import { doc, updateDoc, arrayUnion } from "firebase/firestore";
import { db } from "../firebase";

export async function markCourseComplete(uid, courseId) {
  await updateDoc(doc(db, "users", uid), {
    completedCourses: arrayUnion(courseId),
  });
}

export async function recordQuizResult(uid, quizId, score, total, badge) {
  const updates = {
    completedQuizzes: arrayUnion({ quizId, score, total }),
  };
  if (badge) updates.badges = arrayUnion(badge);
  await updateDoc(doc(db, "users", uid), updates);
}

export async function requestMentor(uid, mentorId, mentorName, message) {
  await updateDoc(doc(db, "users", uid), {
    mentorRequests: arrayUnion({
      mentorId,
      mentorName,
      message,
      requestedAt: new Date().toISOString(),
      status: "pending",
    }),
  });
}

export async function saveJob(uid, jobId) {
  await updateDoc(doc(db, "users", uid), {
    savedJobs: arrayUnion(jobId),
  });
}

export async function setSavingsGoal(uid, goal) {
  await updateDoc(doc(db, "users", uid), {
    savingsGoal: goal,
  });
}

export async function saveLearningPlan(uid, plan) {
  await updateDoc(doc(db, "users", uid), {
    learningPlan: plan,
  });
}
