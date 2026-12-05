import express from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Progress from '../models/Progress.js';
import { requireApiAuth, syncClerkUserToMongo } from '../middleware/auth.js';
import { ApiError } from '../middleware/errorHandler.js';
import { countCourseLessons, findModuleAndLesson, refreshUserLearningStats } from '../utils/statsHelper.js';

const router = express.Router();

/**
 * GET /api/progress
 * Returns dashboard summary: all course progress docs, recent activity, and quiz analytics.
 */
router.get('/', requireApiAuth, async (req, res, next) => {
  try {
    const user = await syncClerkUserToMongo(req.clerkUserId);

    const progressList = await Progress.find({ clerkId: req.clerkUserId })
      .populate('courseId', 'title slug category difficulty thumbnail estimatedHours modules instructor')
      .sort({ lastAccessedAt: -1 });

    // Flatten recent activity across all courses
    const recentActivity = [];
    const quizHistory = [];

    for (const p of progressList) {
      const courseTitle = p.courseId?.title || 'Course';
      const courseId = p.courseId?._id || p.courseId;

      for (const act of p.recentActivity || []) {
        recentActivity.push({
          ...act.toObject(),
          courseId,
          courseTitle,
        });
      }

      for (const q of p.quizScores || []) {
        quizHistory.push({
          ...q.toObject(),
          courseId,
          courseTitle,
        });
      }
    }

    recentActivity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    quizHistory.sort((a, b) => new Date(b.takenAt) - new Date(a.takenAt));

    res.json({
      user,
      progressList,
      recentActivity: recentActivity.slice(0, 15),
      quizHistory: quizHistory.slice(0, 20),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/progress/:courseId
 * Fetch or initialize the student's progress for a specific course.
 */
router.get('/:courseId', requireApiAuth, async (req, res, next) => {
  try {
    const { courseId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      throw new ApiError(400, 'Invalid courseId.');
    }

    const course = await Course.findById(courseId);
    if (!course) {
      throw new ApiError(404, 'Course not found.');
    }

    const user = await syncClerkUserToMongo(req.clerkUserId);
    let progress = await Progress.findOne({
      clerkId: req.clerkUserId,
      courseId: course._id,
    });

    if (!progress) {
      progress = await Progress.create({
        userId: user._id,
        clerkId: req.clerkUserId,
        courseId: course._id,
        completedLessons: [],
        completionPercentage: 0,
        lastAccessedLessonId: course.modules?.[0]?.lessons?.[0]?._id
          ? String(course.modules[0].lessons[0]._id)
          : '',
      });
    }

    res.json({ progress });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/progress/update
 * Marks a lesson complete/incomplete in real time and persists to MongoDB.
 */
router.post('/update', requireApiAuth, async (req, res, next) => {
  try {
    const { courseId, lessonId, completed = true } = req.body || {};
    if (!courseId || !lessonId) {
      throw new ApiError(400, 'courseId and lessonId are required.');
    }
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      throw new ApiError(400, 'Invalid courseId.');
    }

    const course = await Course.findById(courseId);
    if (!course) {
      throw new ApiError(404, 'Course not found.');
    }

    const { lesson } = findModuleAndLesson(course, { lessonId });
    if (!lesson) {
      throw new ApiError(404, 'Lesson not found in this course.');
    }

    const user = await syncClerkUserToMongo(req.clerkUserId);

    // Ensure course is also in enrolledCourses
    if (!user.enrolledCourses.some((id) => String(id) === String(course._id))) {
      user.enrolledCourses.push(course._id);
      await user.save();
    }

    let progress = await Progress.findOne({
      clerkId: req.clerkUserId,
      courseId: course._id,
    });

    if (!progress) {
      progress = new Progress({
        userId: user._id,
        clerkId: req.clerkUserId,
        courseId: course._id,
        completedLessons: [],
      });
    }

    const targetLessonId = String(lessonId);
    const alreadyCompleted = progress.completedLessons.includes(targetLessonId);

    if (completed && !alreadyCompleted) {
      progress.completedLessons.push(targetLessonId);
      progress.recentActivity.unshift({
        type: 'lesson_completed',
        title: `Completed "${lesson.title}"`,
        detail: course.title,
        timestamp: new Date(),
      });
    } else if (!completed && alreadyCompleted) {
      progress.completedLessons = progress.completedLessons.filter((id) => id !== targetLessonId);
    }

    progress.recentActivity = progress.recentActivity.slice(0, 30);

    const totalLessons = countCourseLessons(course);
    progress.completionPercentage =
      totalLessons > 0
        ? Math.min(100, Math.round((progress.completedLessons.length / totalLessons) * 100))
        : 0;
    progress.lastAccessedLessonId = targetLessonId;
    progress.lastAccessedAt = new Date();

    await progress.save();
    const updatedUser = await refreshUserLearningStats(req.clerkUserId);

    res.json({
      progress,
      learningStats: updatedUser?.learningStats,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
