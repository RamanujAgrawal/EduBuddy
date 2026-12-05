import express from 'express';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import Progress from '../models/Progress.js';
import User from '../models/User.js';
import { requireApiAuth, syncClerkUserToMongo } from '../middleware/auth.js';
import { seedDatabase } from '../seeds/seedCourses.js';
import { ApiError } from '../middleware/errorHandler.js';

const router = express.Router();

/**
 * GET /api/courses
 * List courses with optional search, category, and difficulty filters.
 */
router.get('/', async (req, res, next) => {
  try {
    const { search, category, difficulty } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (difficulty && difficulty !== 'All') {
      filter.difficulty = difficulty;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { category: regex },
        { tags: regex },
        { 'instructor.name': regex },
      ];
    }

    const [courses, categories] = await Promise.all([
      Course.find(filter).sort({ createdAt: 1 }),
      Course.distinct('category'),
    ]);

    res.json({
      courses,
      categories: ['All', ...categories.sort()],
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/courses/seed
 * Seeds the database with sample courses.
 */
router.post('/seed', async (req, res, next) => {
  try {
    const force = req.body?.force === true || req.query?.force === 'true';
    const result = await seedDatabase({ force });
    res.status(result.seeded ? 201 : 200).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/courses/:id
 * Fetch a single course by ObjectId or slug, including modules & lessons.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };
    const course = await Course.findOne(query);

    if (!course) {
      throw new ApiError(404, 'Course not found.');
    }

    res.json({ course });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/courses/:id/enroll
 * Enroll the authenticated student in a course and initialize Progress.
 */
router.post('/:id/enroll', requireApiAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };
    const course = await Course.findOne(query);

    if (!course) {
      throw new ApiError(404, 'Course not found.');
    }

    const user = await syncClerkUserToMongo(req.clerkUserId);

    const alreadyEnrolled = user.enrolledCourses.some(
      (cid) => String(cid) === String(course._id)
    );

    if (!alreadyEnrolled) {
      user.enrolledCourses.push(course._id);
      await user.save();
    }

    let progress = await Progress.findOne({
      clerkId: req.clerkUserId,
      courseId: course._id,
    });

    if (!progress) {
      const firstLessonId = course.modules?.[0]?.lessons?.[0]?._id
        ? String(course.modules[0].lessons[0]._id)
        : '';

      progress = await Progress.create({
        userId: user._id,
        clerkId: req.clerkUserId,
        courseId: course._id,
        completedLessons: [],
        completionPercentage: 0,
        lastAccessedLessonId: firstLessonId,
        recentActivity: [
          {
            type: 'course_enrolled',
            title: `Enrolled in ${course.title}`,
            detail: `${course.modules?.length || 0} modules ready`,
            timestamp: new Date(),
          },
        ],
      });
    }

    res.json({
      enrolled: true,
      courseId: course._id,
      progress,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
