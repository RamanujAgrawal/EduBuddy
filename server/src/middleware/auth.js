import { clerkClient, clerkMiddleware, getAuth } from '@clerk/express';
import User from '../models/User.js';

export function isClerkConfigured() {
  const secret = process.env.CLERK_SECRET_KEY || '';
  return Boolean(secret && !secret.includes('your_clerk_secret_key'));
}

/**
 * Safely wraps Clerk's middleware so the server still boots cleanly
 * even before .env secrets are filled in.
 */
export function applyClerkAuth() {
  const clerkHandler = clerkMiddleware();
  return (req, res, next) => {
    if (!isClerkConfigured()) {
      return next();
    }
    return clerkHandler(req, res, next);
  };
}

/**
 * Protects private REST API routes by verifying the Clerk session JWT
 * and returning 401 JSON instead of HTML redirects.
 */
export function requireApiAuth(req, res, next) {
  if (!isClerkConfigured()) {
    return res.status(503).json({
      error: 'Clerk authentication is not configured on the server. Set CLERK_SECRET_KEY in server/.env.',
    });
  }

  try {
    const auth = getAuth(req);
    if (!auth || !auth.userId) {
      return res.status(401).json({
        error: 'Unauthorized. Please sign in to access this resource.',
      });
    }
    req.clerkUserId = auth.userId;
    next();
  } catch (err) {
    return res.status(401).json({
      error: 'Invalid or expired authentication session.',
    });
  }
}

/**
 * Ensures an authenticated Clerk user exists in MongoDB and returns the User doc.
 */
export async function syncClerkUserToMongo(clerkId, profileOverrides = {}) {
  let email = profileOverrides.email;
  let name = profileOverrides.name;
  let avatarUrl = profileOverrides.avatarUrl;

  if ((!email || !name) && isClerkConfigured()) {
    try {
      const clerkUser = await clerkClient.users.getUser(clerkId);
      const primaryEmail =
        clerkUser.emailAddresses?.find((e) => e.id === clerkUser.primaryEmailAddressId)
          ?.emailAddress || clerkUser.emailAddresses?.[0]?.emailAddress;
      email = email || primaryEmail || `${clerkId}@clerk.local`;
      const fullName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ').trim();
      name = name || fullName || clerkUser.username || 'Student';
      avatarUrl = avatarUrl || clerkUser.imageUrl || '';
    } catch (err) {
      // Fallback if Clerk Management API lookup fails
      email = email || `${clerkId}@clerk.local`;
      name = name || 'Student';
    }
  }

  const user = await User.findOneAndUpdate(
    { clerkId },
    {
      $set: {
        email: email || `${clerkId}@clerk.local`,
        name: name || 'Student',
        ...(avatarUrl ? { avatarUrl } : {}),
        'learningStats.lastActiveAt': new Date(),
      },
      $setOnInsert: {
        clerkId,
        enrolledCourses: [],
      },
    },
    { upsert: true, new: true, runValidators: true }
  );

  return user;
}
