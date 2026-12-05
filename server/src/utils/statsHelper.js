import Progress from '../models/Progress.js';
import User from '../models/User.js';

/**
 * Recomputes aggregate learningStats on the User document from all Progress records.
 */
export async function refreshUserLearningStats(clerkId) {
  const allProgress = await Progress.find({ clerkId });

  let totalLessonsCompleted = 0;
  let totalQuizzesTaken = 0;
  let quizPercentageSum = 0;
  let totalAssignmentsSubmitted = 0;

  for (const p of allProgress) {
    totalLessonsCompleted += p.completedLessons?.length || 0;
    const quizzes = p.quizScores || [];
    totalQuizzesTaken += quizzes.length;
    for (const q of quizzes) {
      quizPercentageSum += q.percentage || 0;
    }
    totalAssignmentsSubmitted += p.assignmentSubmissions?.length || 0;
  }

  const averageQuizScore =
    totalQuizzesTaken > 0 ? Math.round(quizPercentageSum / totalQuizzesTaken) : 0;

  const updatedUser = await User.findOneAndUpdate(
    { clerkId },
    {
      $set: {
        'learningStats.totalLessonsCompleted': totalLessonsCompleted,
        'learningStats.totalQuizzesTaken': totalQuizzesTaken,
        'learningStats.averageQuizScore': averageQuizScore,
        'learningStats.totalAssignmentsSubmitted': totalAssignmentsSubmitted,
        'learningStats.lastActiveAt': new Date(),
      },
    },
    { new: true }
  );

  return updatedUser;
}

/**
 * Counts total lessons inside a Course document.
 */
export function countCourseLessons(course) {
  if (!course?.modules) return 0;
  return course.modules.reduce((acc, mod) => acc + (mod.lessons?.length || 0), 0);
}

/**
 * Finds a module and optional lesson inside a Course document by string ID.
 */
export function findModuleAndLesson(course, { moduleId, lessonId } = {}) {
  if (!course?.modules) return { module: null, lesson: null };

  for (const mod of course.modules) {
    if (moduleId && String(mod._id) === String(moduleId)) {
      const lesson = lessonId
        ? mod.lessons?.find((l) => String(l._id) === String(lessonId)) || null
        : null;
      return { module: mod, lesson };
    }
    if (lessonId) {
      const lesson = mod.lessons?.find((l) => String(l._id) === String(lessonId));
      if (lesson) {
        return { module: mod, lesson };
      }
    }
  }
  return { module: null, lesson: null };
}
