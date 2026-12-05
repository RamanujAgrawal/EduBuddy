import express from 'express';
import User from '../models/User.js';
import { requireApiAuth, syncClerkUserToMongo } from '../middleware/auth.js';

const router = express.Router();

/**
 * POST /api/auth/sync
 * Syncs the authenticated Clerk user into MongoDB on login/first visit.
 */
router.post('/sync', requireApiAuth, async (req, res, next) => {
  try {
    const { email, name, avatarUrl } = req.body || {};
    const user = await syncClerkUserToMongo(req.clerkUserId, { email, name, avatarUrl });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 * Returns the authenticated student's MongoDB profile and enrolled courses.
 */
router.get('/me', requireApiAuth, async (req, res, next) => {
  try {
    let user = await User.findOne({ clerkId: req.clerkUserId }).populate(
      'enrolledCourses',
      'title slug category difficulty thumbnail estimatedHours instructor'
    );

    if (!user) {
      user = await syncClerkUserToMongo(req.clerkUserId);
      await user.populate(
        'enrolledCourses',
        'title slug category difficulty thumbnail estimatedHours instructor'
      );
    }

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/webhook
 * Optional Clerk webhook handler for user.created / user.updated events.
 */
router.post('/webhook', async (req, res, next) => {
  try {
    const event = req.body;
    if (!event || !event.type || !event.data) {
      return res.status(400).json({ error: 'Invalid webhook payload' });
    }

    if (event.type === 'user.created' || event.type === 'user.updated') {
      const data = event.data;
      const email =
        data.email_addresses?.find((e) => e.id === data.primary_email_address_id)
          ?.email_address ||
        data.email_addresses?.[0]?.email_address ||
        `${data.id}@clerk.local`;
      const name =
        [data.first_name, data.last_name].filter(Boolean).join(' ').trim() ||
        data.username ||
        'Student';

      await syncClerkUserToMongo(data.id, {
        email,
        name,
        avatarUrl: data.image_url || '',
      });
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
});

export default router;
