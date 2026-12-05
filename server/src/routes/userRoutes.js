import express from 'express';
import { requireApiAuth, syncClerkUserToMongo } from '../middleware/auth.js';
import { ApiError } from '../middleware/errorHandler.js';

const router = express.Router();

const VALID_EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const VALID_TEACHING_STYLES = ['Concise', 'Detailed', 'Socratic'];
const VALID_QUIZ_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

router.use(requireApiAuth);

function formatUserProfileResponse(user) {
  return {
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    profile: {
      bio: user.profile?.bio || '',
      institution: user.profile?.institution || '',
      experienceLevel: user.profile?.experienceLevel || 'Beginner',
      socialLinks: {
        github: user.profile?.socialLinks?.github || '',
        linkedin: user.profile?.socialLinks?.linkedin || '',
      },
    },
    preferences: {
      teachingStyle: user.preferences?.teachingStyle || 'Detailed',
      quizDifficulty: user.preferences?.quizDifficulty || 'Medium',
      interestTags: Array.isArray(user.preferences?.interestTags)
        ? user.preferences.interestTags
        : [],
      dailyStudyGoalMinutes: user.preferences?.dailyStudyGoalMinutes ?? 30,
      emailReminders: {
        quizReminders: user.preferences?.emailReminders?.quizReminders ?? true,
        weeklySummary: user.preferences?.emailReminders?.weeklySummary ?? true,
      },
    },
    learningStats: user.learningStats,
  };
}

/**
 * GET /api/users/profile
 * Loads the authenticated student's learning profile and AI preferences.
 */
router.get('/profile', async (req, res, next) => {
  try {
    const user = await syncClerkUserToMongo(req.clerkUserId);
    res.json(formatUserProfileResponse(user));
  } catch (err) {
    next(err);
  }
});

/**
 * PUT /api/users/profile
 * Updates the authenticated student's learning profile, goals, and AI preferences.
 */
router.put('/profile', async (req, res, next) => {
  try {
    const user = await syncClerkUserToMongo(req.clerkUserId);
    const { profile = {}, preferences = {} } = req.body || {};

    if (
      profile.experienceLevel !== undefined &&
      !VALID_EXPERIENCE_LEVELS.includes(profile.experienceLevel)
    ) {
      throw new ApiError(400, 'Invalid experienceLevel. Choose Beginner, Intermediate, or Advanced.');
    }

    if (
      preferences.teachingStyle !== undefined &&
      !VALID_TEACHING_STYLES.includes(preferences.teachingStyle)
    ) {
      throw new ApiError(400, 'Invalid teachingStyle. Choose Concise, Detailed, or Socratic.');
    }

    if (
      preferences.quizDifficulty !== undefined &&
      !VALID_QUIZ_DIFFICULTIES.includes(preferences.quizDifficulty)
    ) {
      throw new ApiError(400, 'Invalid quizDifficulty. Choose Easy, Medium, or Hard.');
    }

    const nextProfile = {
      bio:
        profile.bio !== undefined
          ? String(profile.bio).trim().slice(0, 500)
          : user.profile?.bio || '',
      institution:
        profile.institution !== undefined
          ? String(profile.institution).trim().slice(0, 150)
          : user.profile?.institution || '',
      experienceLevel:
        profile.experienceLevel || user.profile?.experienceLevel || 'Beginner',
      socialLinks: {
        github:
          profile.socialLinks?.github !== undefined
            ? String(profile.socialLinks.github).trim().slice(0, 300)
            : user.profile?.socialLinks?.github || '',
        linkedin:
          profile.socialLinks?.linkedin !== undefined
            ? String(profile.socialLinks.linkedin).trim().slice(0, 300)
            : user.profile?.socialLinks?.linkedin || '',
      },
    };

    const rawTags =
      preferences.interestTags !== undefined
        ? preferences.interestTags
        : user.preferences?.interestTags || [];
    const normalizedTags = Array.isArray(rawTags)
      ? [...new Set(rawTags.map((t) => String(t).trim()).filter(Boolean))].slice(0, 20)
      : [];

    const studyGoal =
      preferences.dailyStudyGoalMinutes !== undefined
        ? Math.min(600, Math.max(5, Math.round(Number(preferences.dailyStudyGoalMinutes) || 30)))
        : user.preferences?.dailyStudyGoalMinutes ?? 30;

    const nextPreferences = {
      teachingStyle:
        preferences.teachingStyle || user.preferences?.teachingStyle || 'Detailed',
      quizDifficulty:
        preferences.quizDifficulty || user.preferences?.quizDifficulty || 'Medium',
      interestTags: normalizedTags,
      dailyStudyGoalMinutes: studyGoal,
      emailReminders: {
        quizReminders:
          preferences.emailReminders?.quizReminders !== undefined
            ? Boolean(preferences.emailReminders.quizReminders)
            : user.preferences?.emailReminders?.quizReminders ?? true,
        weeklySummary:
          preferences.emailReminders?.weeklySummary !== undefined
            ? Boolean(preferences.emailReminders.weeklySummary)
            : user.preferences?.emailReminders?.weeklySummary ?? true,
      },
    };

    user.profile = nextProfile;
    user.preferences = nextPreferences;
    await user.save();

    res.json(formatUserProfileResponse(user));
  } catch (err) {
    next(err);
  }
});

export default router;
