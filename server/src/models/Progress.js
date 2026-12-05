import mongoose from 'mongoose';

const quizScoreSchema = new mongoose.Schema(
  {
    lessonId: { type: String, required: true },
    lessonTitle: { type: String, default: '' },
    moduleId: { type: String, default: '' },
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    percentage: { type: Number, required: true },
    takenAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const assignmentSubmissionSchema = new mongoose.Schema(
  {
    moduleId: { type: String, required: true },
    moduleTitle: { type: String, default: '' },
    promptTitle: { type: String, default: '' },
    prompt: { type: String, required: true },
    submission: { type: String, required: true },
    rubricScore: { type: Number, required: true, min: 0, max: 100 },
    feedback: { type: String, required: true },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
    submittedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const activitySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['lesson_completed', 'quiz_submitted', 'assignment_submitted', 'course_enrolled'],
      required: true,
    },
    title: { type: String, required: true },
    detail: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    clerkId: {
      type: String,
      required: true,
      index: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    completedLessons: [{ type: String }],
    quizScores: [quizScoreSchema],
    assignmentSubmissions: [assignmentSubmissionSchema],
    recentActivity: [activitySchema],
    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    lastAccessedLessonId: { type: String, default: '' },
    lastAccessedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

progressSchema.index({ clerkId: 1, courseId: 1 }, { unique: true });

const Progress = mongoose.model('Progress', progressSchema);
export default Progress;
