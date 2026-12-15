import type { AssessmentType, GradingScale } from "@/db/schema";
import type {
  ClassAssignment,
  ClassResultRow,
  RosterStudent,
} from "@/lib/queries";

/** Find the grading-scale band a percentage falls into. */
export function gradeForPercentage(
  scales: GradingScale[],
  percentage: number,
): GradingScale | null {
  const match = scales.find(
    (s) => percentage >= s.minScore && percentage <= s.maxScore,
  );
  if (match) return match;
  // Fallback to the lowest band if no exact match (e.g. rounding edge).
  const sorted = [...scales].sort((a, b) => a.minScore - b.minScore);
  return sorted[0] ?? null;
}

export type SubjectScore = {
  subjectName: string;
  total: number;
  max: number;
  percentage: number;
  grade: string;
  points: number;
  remark: string;
};

/**
 * Compute a student's score for one subject in one term.
 *
 * @param assessmentTypes global assessment-type definitions (carry maxScore)
 * @param resultsForSubject the result rows (score per assessment type) for this
 *   student + subject + term
 */
export function computeSubjectScore(
  assessmentTypes: AssessmentType[],
  resultsForSubject: { assessmentTypeId: string; score: number }[],
  scales: GradingScale[],
): SubjectScore {
  let total = 0;
  let max = 0;
  for (const at of assessmentTypes) {
    const r = resultsForSubject.find((x) => x.assessmentTypeId === at.id);
    if (r !== undefined) {
      total += Number(r.score);
      max += Number(at.maxScore);
    }
  }
  const percentage = max > 0 ? (total / max) * 100 : 0;
  const scale = gradeForPercentage(scales, percentage);
  return {
    subjectName: "",
    total: round1(total),
    max: round1(max),
    percentage: round1(percentage),
    grade: scale?.grade ?? "-",
    points: scale?.points ?? 0,
    remark: scale?.remark ?? "",
  };
}

export type StudentReport = {
  enrollmentId: string;
  studentId: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
  subjects: (SubjectScore & { subjectName: string })[];
  average: number;
  totalScore: number;
  totalPoints: number;
  position: number;
};

export type ClassReportCard = {
  students: StudentReport[];
};

/**
 * Assemble a full class report card for one term from the raw pieces fetched by
 * the data layer. Pure function — no DB access.
 */
export function buildClassReportCard(
  roster: RosterStudent[],
  assignments: ClassAssignment[],
  results: ClassResultRow[],
  assessmentTypes: AssessmentType[],
  scales: GradingScale[],
): ClassReportCard {
  const students: StudentReport[] = roster.map((s) => {
    const studentResults = results.filter(
      (r) => r.enrollmentId === s.enrollmentId,
    );
    const subjects = assignments.map((a) => {
      const subjectResults = studentResults.filter(
        (r) => r.subjectAssignmentId === a.assignmentId,
      );
      const score = computeSubjectScore(
        assessmentTypes,
        subjectResults,
        scales,
      );
      return { ...score, subjectName: a.subjectName };
    });
    const graded = subjects.filter((s2) => s2.max > 0);
    const average =
      graded.length > 0
        ? round1(
            graded.reduce((acc, s2) => acc + s2.percentage, 0) /
              graded.length,
          )
        : 0;
    const totalScore = round1(
      subjects.reduce((acc, s2) => acc + s2.total, 0),
    );
    const totalPoints = subjects.reduce((acc, s2) => acc + s2.points, 0);
    return {
      enrollmentId: s.enrollmentId,
      studentId: s.studentId,
      admissionNo: s.admissionNo,
      firstName: s.firstName,
      lastName: s.lastName,
      subjects,
      average,
      totalScore,
      totalPoints,
      position: 0,
    };
  });

  // Rank by average (desc), then total points, then name.
  const sorted = [...students].sort((a, b) => {
    if (b.average !== a.average) return b.average - a.average;
    if (b.totalPoints !== a.totalPoints)
      return b.totalPoints - a.totalPoints;
    return `${a.lastName} ${a.firstName}`.localeCompare(
      `${b.lastName} ${b.firstName}`,
    );
  });
  sorted.forEach((s, i) => {
    s.position = i + 1;
  });

  return { students: sorted };
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
