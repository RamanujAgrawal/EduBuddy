import express from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Progress from '../models/Progress.js';
import { requireApiAuth, syncClerkUserToMongo } from '../middleware/auth.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';
import { ApiError } from '../middleware/errorHandler.js';
import {
  curateLessonResources,
  evaluateAssignmentSubmission,
  generateLessonQuiz,
  generateModuleAssignment,
  streamLessonTutorChat,
} from '../services/groqService.js';
import { findModuleAndLesson, refreshUserLearningStats } from '../utils/statsHelper.js';

const router = express.Router();
const aiRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 25 });

// All AI endpoints require Clerk auth + rate limiting
router.use(requireApiAuth, aiRateLimiter);

/**
 * Helper to resolve course + lesson context safely from DB or request payload.
 */
async function resolveLessonContext({ courseId, lessonId, courseTitle, lessonTitle, lessonContent }) {
  if (courseId && mongoose.Types.ObjectId.isValid(courseId)) {
    const course = await Course.findById(courseId);
    if (course) {
      const { module, lesson } = findModuleAndLesson(course, { lessonId });
      return {
        course,
        module,
        lesson,
        courseTitle: course.title,
        lessonTitle: lesson?.title || lessonTitle || 'Lesson',
        lessonContent: lesson?.content || lessonContent || '',
      };
    }
  }
  return {
    course: null,
    module: null,
    lesson: null,
    courseTitle: courseTitle || 'EduBuddy Course',
    lessonTitle: lessonTitle || 'Lesson',
    lessonContent: lessonContent || '',
  };
}

/**
 * POST /api/ai/chat
 * Context-aware streaming AI Tutor grounded in the active lesson material.
 * Streams Server-Sent Events (SSE): data: {"token":"..."} ... data: {"done":true}
 */
router.post('/chat', async (req, res, next) => {
  const abortController = new AbortController();
  req.on('close', () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  });

  try {
    const { courseId, lessonId, courseTitle, lessonTitle, lessonContent, messages } = req.body || {};

    const [ctx, user] = await Promise.all([
      resolveLessonContext({
        courseId,
        lessonId,
        courseTitle,
        lessonTitle,
        lessonContent,
      }),
      syncClerkUserToMongo(req.clerkUserId),
    ]);

    const teachingStyle = user?.preferences?.teachingStyle || 'Detailed';
    const experienceLevel = user?.profile?.experienceLevel || 'Beginner';

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const result = await streamLessonTutorChat({
      courseTitle: ctx.courseTitle,
      lessonTitle: ctx.lessonTitle,
      lessonContent: ctx.lessonContent,
      messages,
      teachingStyle,
      experienceLevel,
      signal: abortController.signal,
      onToken: (token) => {
        if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify({ token })}\n\n`);
        }
      },
    });

    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ done: true, model: result.model })}\n\n`);
      res.end();
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
    if (res.headersSent && !res.writableEnded) {
      res.write(
        `data: ${JSON.stringify({ error: err.message || 'Streaming failed.' })}\n\n`
      );
      res.end();
    } else {
      next(err);
    }
  }
});

/**
 * POST /api/ai/generate-quiz
 * Generates 5-10 MCQs from the active lesson using Groq strict JSON mode.
 */
router.post('/generate-quiz', async (req, res, next) => {
  try {
    const { courseId, lessonId, numQuestions = 6, difficulty } = req.body || {};
    if (!courseId || !lessonId) {
      throw new ApiError(400, 'courseId and lessonId are required.');
    }

    const [ctx, user] = await Promise.all([
      resolveLessonContext({ courseId, lessonId }),
      syncClerkUserToMongo(req.clerkUserId),
    ]);
    if (!ctx.lesson) {
      throw new ApiError(404, 'Lesson not found.');
    }

    const savedDifficulty = user?.preferences?.quizDifficulty || 'Medium';
    const teachingStyle = user?.preferences?.teachingStyle || 'Detailed';

    const quiz = await generateLessonQuiz({
      courseTitle: ctx.courseTitle,
      lessonTitle: ctx.lessonTitle,
      lessonContent: ctx.lessonContent,
      numQuestions,
      difficulty: difficulty || savedDifficulty,
      teachingStyle,
    });

    res.json({
      courseId,
      lessonId,
      moduleId: ctx.module?._id ? String(ctx.module._id) : '',
      lessonTitle: ctx.lessonTitle,
      ...quiz,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/ai/submit-quiz
 * Grades quiz submission, returns explanations, and persists score to Progress.
 */
router.post('/submit-quiz', async (req, res, next) => {
  try {
    const { courseId, lessonId, lessonTitle, moduleId, questions, selectedAnswers } =
      req.body || {};

    if (!courseId || !lessonId || !Array.isArray(questions) || questions.length === 0) {
      throw new ApiError(400, 'courseId, lessonId, and questions are required.');
    }
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      throw new ApiError(400, 'Invalid courseId.');
    }

    const course = await Course.findById(courseId);
    if (!course) {
      throw new ApiError(404, 'Course not found.');
    }

    let correctCount = 0;
    const results = questions.map((q, index) => {
      const selectedIndex =
        selectedAnswers && selectedAnswers[index] !== undefined
          ? Number(selectedAnswers[index])
          : -1;
      const isCorrect = selectedIndex === Number(q.correctIndex);
      if (isCorrect) correctCount += 1;

      return {
        questionIndex: index,
        question: q.question,
        options: q.options,
        selectedIndex,
        correctIndex: Number(q.correctIndex),
        isCorrect,
        explanation: q.explanation,
      };
    });

    const totalQuestions = questions.length;
    const percentage = Math.round((correctCount / totalQuestions) * 100);

    const user = await syncClerkUserToMongo(req.clerkUserId);
    let progress = await Progress.findOne({
      clerkId: req.clerkUserId,
      courseId: course._id,
    });

    if (!progress) {
      progress = new Progress({
        userId: user._id,
        clerkId: req.clerkUserId,
        courseId: course._id,
      });
    }

    progress.quizScores.push({
      lessonId: String(lessonId),
      lessonTitle: lessonTitle || 'Practice Quiz',
      moduleId: String(moduleId || ''),
      score: correctCount,
      totalQuestions,
      percentage,
      takenAt: new Date(),
    });

    progress.recentActivity.unshift({
      type: 'quiz_submitted',
      title: `Scored ${percentage}% on "${lessonTitle || 'Practice Quiz'}"`,
      detail: `${correctCount}/${totalQuestions} correct in ${course.title}`,
      timestamp: new Date(),
    });
    progress.recentActivity = progress.recentActivity.slice(0, 30);
    progress.lastAccessedAt = new Date();

    await progress.save();
    const updatedUser = await refreshUserLearningStats(req.clerkUserId);

    res.json({
      score: correctCount,
      totalQuestions,
      percentage,
      results,
      progress,
      learningStats: updatedUser?.learningStats,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/ai/generate-assignment
 * Generates a practical coding/written assignment for a course module.
 */
router.post('/generate-assignment', async (req, res, next) => {
  try {
    const { courseId, moduleId } = req.body || {};
    if (!courseId || !moduleId) {
      throw new ApiError(400, 'courseId and moduleId are required.');
    }
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      throw new ApiError(400, 'Invalid courseId.');
    }

    const course = await Course.findById(courseId);
    if (!course) {
      throw new ApiError(404, 'Course not found.');
    }

    const { module } = findModuleAndLesson(course, { moduleId });
    if (!module) {
      throw new ApiError(404, 'Module not found in this course.');
    }

    const lessonsSummary = (module.lessons || [])
      .map((l, idx) => `${idx + 1}. ${l.title} (Concepts: ${(l.keyConcepts || []).join(', ')})`)
      .join('\n');

    const assignment = await generateModuleAssignment({
      courseTitle: course.title,
      moduleTitle: module.title,
      moduleDescription: module.description,
      lessonsSummary,
    });

    res.json({
      courseId,
      moduleId: String(module._id),
      moduleTitle: module.title,
      assignment,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/ai/evaluate-assignment
 * Evaluates a student's text/code submission with Groq and saves rubric score & feedback.
 */
router.post('/evaluate-assignment', async (req, res, next) => {
  try {
    const {
      courseId,
      moduleId,
      moduleTitle,
      assignmentTitle,
      assignmentPrompt,
      rubric,
      submission,
    } = req.body || {};

    if (!courseId || !moduleId || !assignmentPrompt || !submission?.trim()) {
      throw new ApiError(
        400,
        'courseId, moduleId, assignmentPrompt, and non-empty submission are required.'
      );
    }
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      throw new ApiError(400, 'Invalid courseId.');
    }

    const course = await Course.findById(courseId);
    if (!course) {
      throw new ApiError(404, 'Course not found.');
    }

    const evaluation = await evaluateAssignmentSubmission({
      courseTitle: course.title,
      moduleTitle: moduleTitle || 'Course Module',
      assignmentTitle: assignmentTitle || 'Module Assignment',
      assignmentPrompt,
      rubric,
      submission,
    });

    const user = await syncClerkUserToMongo(req.clerkUserId);
    let progress = await Progress.findOne({
      clerkId: req.clerkUserId,
      courseId: course._id,
    });

    if (!progress) {
      progress = new Progress({
        userId: user._id,
        clerkId: req.clerkUserId,
        courseId: course._id,
      });
    }

    progress.assignmentSubmissions.push({
      moduleId: String(moduleId),
      moduleTitle: moduleTitle || 'Course Module',
      promptTitle: assignmentTitle || 'Module Assignment',
      prompt: assignmentPrompt,
      submission,
      rubricScore: evaluation.rubricScore,
      feedback: evaluation.feedback,
      strengths: evaluation.strengths,
      improvements: evaluation.improvements,
      submittedAt: new Date(),
    });

    progress.recentActivity.unshift({
      type: 'assignment_submitted',
      title: `Scored ${evaluation.rubricScore}/100 on "${assignmentTitle || 'Assignment'}"`,
      detail: `${moduleTitle || 'Module'} • ${course.title}`,
      timestamp: new Date(),
    });
    progress.recentActivity = progress.recentActivity.slice(0, 30);
    progress.lastAccessedAt = new Date();

    await progress.save();
    const updatedUser = await refreshUserLearningStats(req.clerkUserId);

    res.json({
      evaluation,
      progress,
      learningStats: updatedUser?.learningStats,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/ai/curate-resources
 * Generates tailored study notes, key takeaways, and recommended reading topics.
 */
router.post('/curate-resources', async (req, res, next) => {
  try {
    const { courseId, lessonId } = req.body || {};
    if (!courseId || !lessonId) {
      throw new ApiError(400, 'courseId and lessonId are required.');
    }

    const ctx = await resolveLessonContext({ courseId, lessonId });
    if (!ctx.lesson) {
      throw new ApiError(404, 'Lesson not found.');
    }

    const progress = await Progress.findOne({
      clerkId: req.clerkUserId,
      courseId: ctx.course._id,
    });

    const curated = await curateLessonResources({
      courseTitle: ctx.courseTitle,
      lessonTitle: ctx.lessonTitle,
      lessonContent: ctx.lessonContent,
      completionPercentage: progress?.completionPercentage || 0,
    });

    res.json({
      courseId,
      lessonId,
      lessonTitle: ctx.lessonTitle,
      completionPercentage: progress?.completionPercentage || 0,
      resources: curated,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
