import Groq from 'groq-sdk';
import { ApiError } from '../middleware/errorHandler.js';

const PRIMARY_MODEL = () => process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
const FALLBACK_MODELS = ['llama-3.1-8b-instant', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b'];

let groqClient = null;

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY || '';
  if (!apiKey || apiKey.includes('your_groq_api_key')) {
    throw new ApiError(
      503,
      'Groq AI is not configured. Please set a valid GROQ_API_KEY in server/.env.'
    );
  }
  if (!groqClient) {
    groqClient = new Groq({ apiKey, maxRetries: 2, timeout: 45_000 });
  }
  return groqClient;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Executes a Groq completion with exponential backoff on rate-limit (429) or
 * transient 5xx errors, and falls back to llama-3.1-8b-instant if needed.
 */
async function executeWithResilience(fn) {
  const models = [...new Set([PRIMARY_MODEL(), ...FALLBACK_MODELS])];
  let lastErr = null;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await fn(model);
      } catch (err) {
        lastErr = err;
        const status = err?.status || err?.statusCode;
        const isRetryable = status === 429 || (status >= 500 && status < 600);

        if (status === 401 || status === 403) {
          throw new ApiError(502, 'Groq API authentication failed. Verify GROQ_API_KEY.');
        }

        if (isRetryable && attempt === 0) {
          const retryAfter = Number(err?.headers?.['retry-after']) || 1.5;
          await sleep(Math.min(retryAfter * 1000, 4000));
          continue;
        }
        break;
      }
    }
  }

  const status = lastErr?.status === 429 ? 429 : 502;
  throw new ApiError(
    status,
    lastErr?.message || 'AI service temporarily unavailable. Please try again shortly.'
  );
}

/**
 * Safely parses JSON returned by LLM, stripping markdown fences if present.
 */
function parseJsonSafely(rawText, fallbackErrorMsg) {
  if (!rawText || typeof rawText !== 'string') {
    throw new ApiError(502, fallbackErrorMsg);
  }
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new ApiError(502, fallbackErrorMsg);
  }
}

const TEACHING_STYLE_GUIDE = {
  Concise:
    'TEACHING STYLE — CONCISE: Keep explanations crisp, direct, and high-signal. Prefer short bullet points and compact code snippets over long paragraphs.',
  Detailed:
    'TEACHING STYLE — DETAILED: Provide thorough, step-by-step explanations with clear intuition, edge-case notes, and worked examples.',
  Socratic:
    'TEACHING STYLE — SOCRATIC: Guide the student toward understanding using thoughtful probing questions and incremental hints before giving away the complete answer.',
};

/**
 * Streams a context-aware AI Tutor response grounded in the active lesson.
 */
export async function streamLessonTutorChat({
  courseTitle,
  lessonTitle,
  lessonContent,
  messages,
  teachingStyle = 'Detailed',
  experienceLevel = 'Beginner',
  onToken,
  signal,
}) {
  const client = getGroqClient();
  const styleInstruction =
    TEACHING_STYLE_GUIDE[teachingStyle] || TEACHING_STYLE_GUIDE.Detailed;

  const systemPrompt = `You are EduBuddy AI Tutor, an encouraging, clear, and rigorous personal tutor embedded inside a course lesson.

ACTIVE COURSE: ${courseTitle || 'EduBuddy Course'}
ACTIVE LESSON: ${lessonTitle || 'Current Lesson'}
STUDENT EXPERIENCE LEVEL: ${experienceLevel}
PREFERRED TEACHING STYLE: ${teachingStyle}
${styleInstruction}

LESSON MATERIAL / TRANSCRIPT:
"""
${(lessonContent || '').slice(0, 8000)}
"""

INSTRUCTIONS:
- Ground your explanations directly in the active lesson material above. Reference specific concepts, formulas, or code patterns from the lesson when helpful.
- Adapt your depth and tone to the student's experience level (${experienceLevel}) and preferred teaching style (${teachingStyle}).
- If the student asks something tangential or beyond the lesson, gently bridge from the lesson concepts and clearly note when you are adding supplementary context.
- Use clean Markdown formatting and fenced code blocks with language tags when showing code.`;

  const sanitizedHistory = (messages || [])
    .slice(-12)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 3000) }));

  if (sanitizedHistory.length === 0) {
    throw new ApiError(400, 'At least one user message is required.');
  }

  return executeWithResilience(async (model) => {
    const stream = await client.chat.completions.create(
      {
        model,
        messages: [{ role: 'system', content: systemPrompt }, ...sanitizedHistory],
        temperature: 0.4,
        max_tokens: 1500,
        stream: true,
      },
      signal ? { signal } : undefined
    );

    let fullText = '';
    for await (const chunk of stream) {
      const token = chunk.choices?.[0]?.delta?.content || '';
      if (token) {
        fullText += token;
        onToken(token);
      }
    }
    return { text: fullText, model };
  });
}

/**
 * Generates 5-10 multiple choice questions in strict JSON mode from lesson content.
 */
export async function generateLessonQuiz({
  courseTitle,
  lessonTitle,
  lessonContent,
  numQuestions = 6,
  difficulty = 'Medium',
  teachingStyle = 'Detailed',
}) {
  const client = getGroqClient();
  const count = Math.min(10, Math.max(5, Number(numQuestions) || 6));

  const difficultyGuidance =
    difficulty === 'Easy' || difficulty === 'Beginner'
      ? 'Focus on foundational comprehension, core definitions, and straightforward examples.'
      : difficulty === 'Hard' || difficulty === 'Advanced'
      ? 'Include multi-step reasoning, subtle edge cases, trade-off analysis, and code-tracing questions.'
      : 'Balance conceptual understanding with practical application and code comprehension.';

  const explanationStyle =
    teachingStyle === 'Concise'
      ? 'Keep each explanation crisp (1-2 direct sentences).'
      : teachingStyle === 'Socratic'
      ? 'Write each explanation so it walks the student through the reasoning step by step with a reflective takeaway.'
      : 'Write thorough, clear explanations covering both why the correct answer works and why distractors fail.';

  const prompt = `Create a ${count}-question multiple-choice practice quiz (${difficulty} difficulty) strictly based on the following lesson.

Course: ${courseTitle}
Lesson: ${lessonTitle}
Target Difficulty: ${difficulty} — ${difficultyGuidance}
Preferred Explanation Style: ${teachingStyle} — ${explanationStyle}

Lesson Content:
"""
${(lessonContent || '').slice(0, 8000)}
"""

Return ONLY valid JSON matching this exact schema:
{
  "title": "Practice Quiz: ${lessonTitle}",
  "questions": [
    {
      "question": "Clear question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Explanation tailored to the student's ${teachingStyle} teaching style preference."
    }
  ]
}

Rules:
- Generate exactly ${count} questions calibrated to ${difficulty} difficulty.
- Each question must have exactly 4 distinct options.
- "correctIndex" must be an integer 0, 1, 2, or 3.`;

  return executeWithResilience(async (model) => {
    const completion = await client.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: `You are an expert educational assessment designer. Calibrate question rigor to ${difficulty} difficulty and write explanations in a ${teachingStyle} teaching style. Output strictly valid JSON only.`,
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 2600,
      response_format: { type: 'json_object' },
    });

    const parsed = parseJsonSafely(
      completion.choices?.[0]?.message?.content,
      'Failed to parse generated quiz JSON from AI.'
    );

    const rawQuestions = Array.isArray(parsed.questions) ? parsed.questions : [];
    const normalized = rawQuestions
      .filter(
        (q) =>
          q &&
          typeof q.question === 'string' &&
          Array.isArray(q.options) &&
          q.options.length === 4
      )
      .map((q) => {
        const idx = Number(q.correctIndex);
        return {
          question: q.question.trim(),
          options: q.options.map((o) => String(o).trim()),
          correctIndex: Number.isInteger(idx) && idx >= 0 && idx <= 3 ? idx : 0,
          explanation: String(q.explanation || 'Review the lesson section for details.').trim(),
        };
      });

    if (normalized.length === 0) {
      throw new ApiError(502, 'AI returned an empty or malformed quiz. Please retry.');
    }

    return {
      title: parsed.title || `Practice Quiz: ${lessonTitle}`,
      model,
      questions: normalized,
    };
  });
}

/**
 * Generates a practical hands-on assignment / coding prompt for a module.
 */
export async function generateModuleAssignment({
  courseTitle,
  moduleTitle,
  moduleDescription,
  lessonsSummary,
}) {
  const client = getGroqClient();

  const prompt = `Design a practical, real-world assignment or coding challenge for a student who just studied this course module.

Course: ${courseTitle}
Module: ${moduleTitle}
Module Description: ${moduleDescription || 'Core module concepts'}
Lessons Covered:
${lessonsSummary}

Return ONLY valid JSON matching this exact schema:
{
  "title": "Descriptive assignment title",
  "estimatedMinutes": 25,
  "scenario": "Detailed problem statement and instructions in markdown",
  "requirements": ["Requirement 1", "Requirement 2", "Requirement 3"],
  "starterTemplate": "// Optional starter code or structured response template",
  "rubric": [
    { "criterion": "Correctness & Logic", "maxPoints": 40, "description": "What full credit looks like" },
    { "criterion": "Efficiency & Edge Cases", "maxPoints": 30, "description": "Handling edge cases and complexity" },
    { "criterion": "Clarity & Explanation", "maxPoints": 30, "description": "Clean code/reasoning and explanation" }
  ]
}`;

  return executeWithResilience(async (model) => {
    const completion = await client.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: 'You are a senior software engineering & computer science instructor. Output strictly valid JSON.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
      max_tokens: 1800,
      response_format: { type: 'json_object' },
    });

    const parsed = parseJsonSafely(
      completion.choices?.[0]?.message?.content,
      'Failed to parse assignment JSON from AI.'
    );

    return {
      title: parsed.title || `${moduleTitle} — Practical Assignment`,
      estimatedMinutes: Number(parsed.estimatedMinutes) || 25,
      scenario: parsed.scenario || 'Complete the module challenge below.',
      requirements: Array.isArray(parsed.requirements) ? parsed.requirements : [],
      starterTemplate: typeof parsed.starterTemplate === 'string' ? parsed.starterTemplate : '',
      rubric: Array.isArray(parsed.rubric) ? parsed.rubric : [],
      model,
    };
  });
}

/**
 * Evaluates a student's text/code assignment submission against the rubric.
 */
export async function evaluateAssignmentSubmission({
  courseTitle,
  moduleTitle,
  assignmentTitle,
  assignmentPrompt,
  rubric,
  submission,
}) {
  const client = getGroqClient();

  const prompt = `Evaluate the student's assignment submission fairly, constructively, and accurately against the rubric.

Course: ${courseTitle}
Module: ${moduleTitle}
Assignment: ${assignmentTitle}
Prompt:
"""
${(assignmentPrompt || '').slice(0, 4000)}
"""
Rubric:
${JSON.stringify(rubric || [], null, 2)}

Student Submission:
"""
${(submission || '').slice(0, 6000)}
"""

Return ONLY valid JSON matching this exact schema:
{
  "rubricScore": 85,
  "verdict": "Strong Work",
  "feedback": "Detailed overall feedback in markdown explaining what worked well and how to improve.",
  "strengths": ["Specific strength 1", "Specific strength 2"],
  "improvements": ["Actionable next improvement 1", "Actionable next improvement 2"],
  "criteriaBreakdown": [
    { "criterion": "Criterion name", "score": 35, "maxPoints": 40, "comment": "Specific feedback" }
  ]
}

Rules:
- "rubricScore" must be an integer from 0 to 100.
- If the submission is blank, trivial, or completely off-topic, score accordingly and explain kindly what is missing.`;

  return executeWithResilience(async (model) => {
    const completion = await client.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: 'You are an expert technical grader providing rubric-aligned feedback. Output strictly valid JSON.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.2,
      max_tokens: 1800,
      response_format: { type: 'json_object' },
    });

    const parsed = parseJsonSafely(
      completion.choices?.[0]?.message?.content,
      'Failed to parse evaluation JSON from AI.'
    );

    const score = Math.min(100, Math.max(0, Math.round(Number(parsed.rubricScore) || 0)));

    return {
      rubricScore: score,
      verdict: parsed.verdict || (score >= 80 ? 'Strong Work' : score >= 60 ? 'Good Progress' : 'Needs Revision'),
      feedback: parsed.feedback || 'Evaluation completed.',
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
      criteriaBreakdown: Array.isArray(parsed.criteriaBreakdown) ? parsed.criteriaBreakdown : [],
      model,
    };
  });
}

/**
 * Curates structured study notes, key takeaways, and external reading topics
 * tailored to the active lesson and the student's current course progress.
 */
export async function curateLessonResources({
  courseTitle,
  lessonTitle,
  lessonContent,
  completionPercentage = 0,
}) {
  const client = getGroqClient();

  const prompt = `Curate personalized study notes and extra learning resources for a student studying this lesson.

Course: ${courseTitle}
Lesson: ${lessonTitle}
Student's Current Course Progress: ${completionPercentage}%

Lesson Content:
"""
${(lessonContent || '').slice(0, 7000)}
"""

Return ONLY valid JSON matching this exact schema:
{
  "studyNotes": "Concise, high-yield summary notes in markdown tailored to their progress stage.",
  "keyTakeaways": ["Takeaway 1", "Takeaway 2", "Takeaway 3", "Takeaway 4"],
  "commonPitfalls": ["Pitfall 1 to watch out for", "Pitfall 2"],
  "recommendedTopics": [
    {
      "topic": "Specific reading topic or documentation guide",
      "whyItMatters": "1-sentence reason tailored to this lesson and student progress",
      "searchQuery": "Suggested search query or official docs keyword"
    }
  ],
  "practicePrompt": "One quick self-check exercise the student can try right now"
}`;

  return executeWithResilience(async (model) => {
    const completion = await client.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content: 'You are an expert personalized learning coach. Output strictly valid JSON.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.4,
      max_tokens: 1600,
      response_format: { type: 'json_object' },
    });

    const parsed = parseJsonSafely(
      completion.choices?.[0]?.message?.content,
      'Failed to parse curated resources JSON from AI.'
    );

    return {
      studyNotes: parsed.studyNotes || '',
      keyTakeaways: Array.isArray(parsed.keyTakeaways) ? parsed.keyTakeaways : [],
      commonPitfalls: Array.isArray(parsed.commonPitfalls) ? parsed.commonPitfalls : [],
      recommendedTopics: Array.isArray(parsed.recommendedTopics) ? parsed.recommendedTopics : [],
      practicePrompt: parsed.practicePrompt || '',
      model,
    };
  });
}
