import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    clerkId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      default: 'Student',
      trim: true,
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    enrolledCourses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
      },
    ],
    profile: {
      bio: { type: String, default: '', maxlength: 500, trim: true },
      institution: { type: String, default: '', maxlength: 150, trim: true },
      experienceLevel: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        default: 'Beginner',
      },
      socialLinks: {
        github: { type: String, default: '', trim: true },
        linkedin: { type: String, default: '', trim: true },
      },
    },
    preferences: {
      teachingStyle: {
        type: String,
        enum: ['Concise', 'Detailed', 'Socratic'],
        default: 'Detailed',
      },
      quizDifficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        default: 'Medium',
      },
      interestTags: [{ type: String, trim: true }],
      dailyStudyGoalMinutes: {
        type: Number,
        default: 30,
        min: 5,
        max: 600,
      },
      emailReminders: {
        quizReminders: { type: Boolean, default: true },
        weeklySummary: { type: Boolean, default: true },
      },
    },
    learningStats: {
      totalLessonsCompleted: { type: Number, default: 0 },
      totalQuizzesTaken: { type: Number, default: 0 },
      averageQuizScore: { type: Number, default: 0 },
      totalAssignmentsSubmitted: { type: Number, default: 0 },
      lastActiveAt: { type: Date, default: Date.now },
    },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);
export default User;
