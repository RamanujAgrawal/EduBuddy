import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  order: { type: Number, required: true, default: 1 },
  durationMinutes: { type: Number, default: 15 },
  videoUrl: { type: String, default: '' },
  content: { type: String, required: true },
  keyConcepts: [{ type: String }],
});

const moduleSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  order: { type: Number, required: true, default: 1 },
  lessons: [lessonSchema],
});

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    thumbnail: { type: String, default: '' },
    instructor: {
      name: { type: String, required: true },
      title: { type: String, default: 'Lead Instructor' },
    },
    estimatedHours: { type: Number, default: 6 },
    tags: [{ type: String }],
    modules: [moduleSchema],
  },
  { timestamps: true }
);

courseSchema.virtual('totalLessons').get(function () {
  if (!this.modules) return 0;
  return this.modules.reduce((sum, mod) => sum + (mod.lessons?.length || 0), 0);
});

courseSchema.set('toJSON', { virtuals: true });
courseSchema.set('toObject', { virtuals: true });

const Course = mongoose.model('Course', courseSchema);
export default Course;
