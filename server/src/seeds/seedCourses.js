import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Course from '../models/Course.js';
import { sampleCourses } from './seedData.js';

dotenv.config();

export async function seedDatabase({ force = false } = {}) {
  const existingCount = await Course.countDocuments();
  if (existingCount > 0 && !force) {
    return {
      seeded: false,
      message: `Database already has ${existingCount} courses. Pass force=true to re-seed.`,
      count: existingCount,
    };
  }

  if (force) {
    await Course.deleteMany({});
  }

  const inserted = [];
  for (const course of sampleCourses) {
    const updated = await Course.findOneAndUpdate(
      { slug: course.slug },
      course,
      { upsert: true, new: true, runValidators: true }
    );
    inserted.push(updated);
  }

  return {
    seeded: true,
    message: `Successfully seeded ${inserted.length} courses.`,
    count: inserted.length,
    courses: inserted,
  };
}

// Allow running directly via `npm run seed`
const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop());

if (isDirectRun) {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/edubuddy';
  mongoose
    .connect(uri)
    .then(async () => {
      console.log('Connected to MongoDB for seeding...');
      const result = await seedDatabase({ force: true });
      console.log(result.message);
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
