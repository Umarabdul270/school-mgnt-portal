import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  academicSessions,
  applicationDocuments,
  assessmentTypes,
  attendanceRecords,
  classes,
  enrollments,
  gradingScales,
  levels,
  newsPosts,
  results,
  studentApplications,
  studentProfiles,
  subjectAssignments,
  subjects,
  teacherApplications,
  teacherProfiles,
  terms,
  users,
  vacancies,
} from "@/db/schema";

// ---------------------------------------------------------------------------
// Session / term helpers
// ---------------------------------------------------------------------------

export type CurrentSession = {
  id: string;
  name: string;
  terms: { id: string; name: string; sortOrder: number }[];
};

/**
 * The active academic session (is_current = true), with its ordered terms.
 * Falls back to the most recent session if none is flagged current.
 */
export async function getCurrentSession(): Promise<CurrentSession | null> {
  const rows = await db
    .select()
    .from(academicSessions)
    .orderBy(
      desc(academicSessions.isCurrent),
      desc(academicSessions.startDate),
    )
    .limit(1);
  const session = rows[0];
  if (!session) return null;

  const termRows = await db
    .select({ id: terms.id, name: terms.name, sortOrder: terms.sortOrder })
    .from(terms)
    .where(eq(terms.sessionId, session.id))
    .orderBy(asc(terms.sortOrder));

  return { id: session.id, name: session.name, terms: termRows };
}

export async function getTerms(sessionId: string) {
  return db
    .select()
    .from(terms)
    .where(eq(terms.sessionId, sessionId))
    .orderBy(asc(terms.sortOrder));
}

// ---------------------------------------------------------------------------
// Profile lookups (current user → role-specific profile)
// ---------------------------------------------------------------------------

export async function getTeacherProfileId(
  userId: string,
): Promise<string | null> {
  const rows = await db
    .select({ id: teacherProfiles.id })
    .from(teacherProfiles)
    .where(eq(teacherProfiles.userId, userId))
    .limit(1);
  return rows[0]?.id ?? null;
}

export async function getStudentProfileByUser(
  userId: string,
): Promise<{ profile: typeof studentProfiles.$inferSelect; user: typeof users.$inferSelect } | null> {
  const rows = await db
    .select()
    .from(studentProfiles)
    .leftJoin(users, eq(studentProfiles.userId, users.id))
    .where(eq(studentProfiles.userId, userId))
    .limit(1);
  const row = rows[0];
  if (!row || !row.users) return null;
  return { profile: row.student_profiles, user: row.users };
}

export async function getStudentClassName(
  studentId: string,
  sessionId: string,
): Promise<string | null> {
  const rows = await db
    .select({ className: classes.name })
    .from(enrollments)
    .leftJoin(classes, eq(enrollments.classId, classes.id))
    .where(
      and(
        eq(enrollments.studentId, studentId),
        eq(enrollments.sessionId, sessionId),
      ),
    )
    .limit(1);
  return rows[0]?.className ?? null;
}

// ---------------------------------------------------------------------------
// List helpers (admin)
// ---------------------------------------------------------------------------

export type ClassRow = {
  id: string;
  name: string;
  levelName: string;
  sessionId: string;
  enrollmentCount: number;
};

export async function listClasses(sessionId: string): Promise<ClassRow[]> {
  const rows = await db
    .select({
      id: classes.id,
      name: classes.name,
      levelName: levels.name,
      sessionId: classes.sessionId,
      enrollmentCount: sql<number>`count(${enrollments.id})::int`,
    })
    .from(classes)
    .innerJoin(levels, eq(classes.levelId, levels.id))
    .leftJoin(enrollments, eq(enrollments.classId, classes.id))
    .where(eq(classes.sessionId, sessionId))
    .groupBy(classes.id, classes.name, levels.name, levels.sortOrder, classes.sessionId)
    .orderBy(asc(levels.sortOrder), asc(classes.name));
  return rows;
}

export type TeacherRow = {
  id: string;
  userId: string;
  employeeNo: string | null;
  firstName: string;
  lastName: string;
  email: string;
};

export async function listTeachers(): Promise<TeacherRow[]> {
  const rows = await db
    .select({
      id: teacherProfiles.id,
      userId: users.id,
      employeeNo: teacherProfiles.employeeNo,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
    })
    .from(teacherProfiles)
    .innerJoin(users, eq(teacherProfiles.userId, users.id))
    .orderBy(asc(users.lastName), asc(users.firstName));
  return rows.filter((r) => r.firstName);
}

export type StudentRow = {
  id: string;
  userId: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
  email: string;
  className: string | null;
  status: "ACTIVE" | "GRADUATED" | "WITHDRAWN" | "SUSPENDED";
};

export async function listStudents(sessionId: string): Promise<StudentRow[]> {
  const rows = await db
    .select({
      id: studentProfiles.id,
      userId: users.id,
      admissionNo: studentProfiles.admissionNo,
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
      className: classes.name,
      status: studentProfiles.status,
    })
    .from(studentProfiles)
    .innerJoin(users, eq(studentProfiles.userId, users.id))
    .leftJoin(
      enrollments,
      and(
        eq(enrollments.studentId, studentProfiles.id),
        eq(enrollments.sessionId, sessionId),
      ),
    )
    .leftJoin(classes, eq(enrollments.classId, classes.id))
    .orderBy(asc(users.lastName), asc(users.firstName));
  return rows.filter((r) => r.firstName);
}

export async function listSubjects() {
  return db.select().from(subjects).orderBy(asc(subjects.name));
}

export async function listAssessmentTypes() {
  return db.select().from(assessmentTypes).orderBy(asc(assessmentTypes.id));
}

export async function listGradingScales() {
  return db
    .select()
    .from(gradingScales)
    .orderBy(desc(gradingScales.minScore));
}

export async function listLevels() {
  return db.select().from(levels).orderBy(asc(levels.sortOrder));
}

export async function listUnenrolledStudents(sessionId: string) {
  const enrolled = db
    .select({ studentId: enrollments.studentId })
    .from(enrollments)
    .where(eq(enrollments.sessionId, sessionId));
  const rows = await db
    .select({
      id: studentProfiles.id,
      admissionNo: studentProfiles.admissionNo,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(studentProfiles)
    .innerJoin(users, eq(studentProfiles.userId, users.id))
    .where(
      and(
        sql`${studentProfiles.id} not in (${enrolled})`,
      ),
    )
    .orderBy(asc(users.lastName), asc(users.firstName));
  return rows.filter((r) => r.firstName);
}

// ---------------------------------------------------------------------------
// Enrollment / class rosters
// ---------------------------------------------------------------------------

export type RosterStudent = {
  enrollmentId: string;
  studentId: string;
  admissionNo: string;
  firstName: string;
  lastName: string;
};

export async function getRoster(classId: string): Promise<RosterStudent[]> {
  const rows = await db
    .select({
      enrollmentId: enrollments.id,
      studentId: studentProfiles.id,
      admissionNo: studentProfiles.admissionNo,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(enrollments)
    .innerJoin(studentProfiles, eq(enrollments.studentId, studentProfiles.id))
    .innerJoin(users, eq(studentProfiles.userId, users.id))
    .where(eq(enrollments.classId, classId))
    .orderBy(asc(users.lastName), asc(users.firstName));
  return rows.filter((r) => r.firstName);
}

export type EnrollmentRow = {
  enrollmentId: string;
  studentName: string;
  admissionNo: string;
  className: string;
};

export async function listEnrollments(
  sessionId: string,
): Promise<EnrollmentRow[]> {
  const rows = await db
    .select({
      enrollmentId: enrollments.id,
      studentName: sql<string>`concat(${users.firstName}, ' ', ${users.lastName})`,
      admissionNo: studentProfiles.admissionNo,
      className: classes.name,
    })
    .from(enrollments)
    .innerJoin(studentProfiles, eq(enrollments.studentId, studentProfiles.id))
    .innerJoin(users, eq(studentProfiles.userId, users.id))
    .innerJoin(classes, eq(enrollments.classId, classes.id))
    .where(eq(enrollments.sessionId, sessionId))
    .orderBy(asc(classes.name), asc(users.lastName), asc(users.firstName));
  return rows;
}

export type AssignmentRow = {
  id: string;
  teacherName: string;
  subjectName: string;
  className: string;
};

export async function listAssignments(
  sessionId: string,
): Promise<AssignmentRow[]> {
  const rows = await db
    .select({
      id: subjectAssignments.id,
      teacherName: sql<string>`concat(${users.firstName}, ' ', ${users.lastName})`,
      subjectName: subjects.name,
      className: classes.name,
    })
    .from(subjectAssignments)
    .innerJoin(teacherProfiles, eq(subjectAssignments.teacherId, teacherProfiles.id))
    .innerJoin(users, eq(teacherProfiles.userId, users.id))
    .innerJoin(subjects, eq(subjectAssignments.subjectId, subjects.id))
    .innerJoin(classes, eq(subjectAssignments.classId, classes.id))
    .where(eq(subjectAssignments.sessionId, sessionId))
    .orderBy(asc(classes.name), asc(subjects.name));
  return rows;
}

export async function getClassById(classId: string) {
  const rows = await db
    .select({
      id: classes.id,
      name: classes.name,
      levelName: levels.name,
      sessionId: classes.sessionId,
    })
    .from(classes)
    .innerJoin(levels, eq(classes.levelId, levels.id))
    .where(eq(classes.id, classId))
    .limit(1);
  return rows[0] ?? null;
}

// ---------------------------------------------------------------------------
// Subject assignments (teacher → subject/class)
// ---------------------------------------------------------------------------

export type TeacherAssignment = {
  assignmentId: string;
  classId: string;
  className: string;
  levelName: string;
  subjectId: string;
  subjectName: string;
};

export async function getTeacherAssignments(
  teacherId: string,
  sessionId: string,
): Promise<TeacherAssignment[]> {
  const rows = await db
    .select({
      assignmentId: subjectAssignments.id,
      classId: classes.id,
      className: classes.name,
      levelName: levels.name,
      subjectId: subjects.id,
      subjectName: subjects.name,
    })
    .from(subjectAssignments)
    .innerJoin(classes, eq(subjectAssignments.classId, classes.id))
    .innerJoin(levels, eq(classes.levelId, levels.id))
    .innerJoin(subjects, eq(subjectAssignments.subjectId, subjects.id))
    .where(
      and(
        eq(subjectAssignments.teacherId, teacherId),
        eq(subjectAssignments.sessionId, sessionId),
      ),
    )
    .orderBy(asc(levels.sortOrder), asc(subjects.name));
  return rows;
}

export async function getAssignmentById(assignmentId: string) {
  const rows = await db
    .select({
      assignmentId: subjectAssignments.id,
      classId: classes.id,
      className: classes.name,
      levelName: levels.name,
      subjectId: subjects.id,
      subjectName: subjects.name,
      teacherId: subjectAssignments.teacherId,
    })
    .from(subjectAssignments)
    .innerJoin(classes, eq(subjectAssignments.classId, classes.id))
    .innerJoin(levels, eq(classes.levelId, levels.id))
    .innerJoin(subjects, eq(subjectAssignments.subjectId, subjects.id))
    .where(eq(subjectAssignments.id, assignmentId))
    .limit(1);
  return rows[0] ?? null;
}

// ---------------------------------------------------------------------------
// Attendance
// ---------------------------------------------------------------------------

/** Map of studentId -> status for a given class/date (empty if none marked). */
export async function getAttendanceMap(
  classId: string,
  date: string,
): Promise<Map<string, string>> {
  const rows = await db
    .select({
      studentId: attendanceRecords.studentId,
      status: attendanceRecords.status,
    })
    .from(attendanceRecords)
    .where(
      and(
        eq(attendanceRecords.classId, classId),
        eq(attendanceRecords.date, date),
      ),
    );
  return new Map(rows.map((r) => [r.studentId, r.status]));
}

export async function getClassAttendanceSummary(
  classId: string,
  sessionId: string,
): Promise<{ date: string; present: number; total: number }[]> {
  // Simple per-date rollup across the session for the class.
  const rows = await db
    .select({
      date: attendanceRecords.date,
      present: sql<number>`count(*) filter (where ${attendanceRecords.status} = 'PRESENT')::int`,
      total: sql<number>`count(*)::int`,
    })
    .from(attendanceRecords)
    .where(eq(attendanceRecords.classId, classId))
    .groupBy(attendanceRecords.date)
    .orderBy(desc(attendanceRecords.date));
  return rows;
}

// ---------------------------------------------------------------------------
// Dashboard stats
// ---------------------------------------------------------------------------

export async function getAdminStats(sessionId: string) {
  const [
    students,
    teachers,
    classesCount,
    subjectsCount,
    enrollmentCount,
    applicationCount,
    vacancyAppCount,
  ] = await Promise.all([
    db.$count(studentProfiles),
    db.$count(teacherProfiles),
    db
      .select({ c: sql<number>`count(*)::int` })
      .from(classes)
      .where(eq(classes.sessionId, sessionId)),
    db.$count(subjects),
    db
      .select({ c: sql<number>`count(*)::int` })
      .from(enrollments)
      .where(eq(enrollments.sessionId, sessionId)),
    db.$count(studentApplications),
    db.$count(teacherApplications),
  ]);
  return {
    students,
    teachers,
    classes: classesCount[0]?.c ?? 0,
    subjects: subjectsCount,
    enrollments: enrollmentCount[0]?.c ?? 0,
    applications: applicationCount,
    jobApplications: vacancyAppCount,
  };
}

// ---------------------------------------------------------------------------
// Results
// ---------------------------------------------------------------------------

export type ResultCell = {
  enrollmentId: string;
  assessmentTypeId: string;
  score: number;
};

/**
 * All result rows for a given subject assignment + term, keyed on the client by
 * (enrollmentId, assessmentTypeId).
 */
export async function getResultsForAssignmentTerm(
  assignmentId: string,
  termId: string,
): Promise<ResultCell[]> {
  const rows = await db
    .select({
      enrollmentId: results.enrollmentId,
      assessmentTypeId: results.assessmentTypeId,
      score: results.score,
    })
    .from(results)
    .where(
      and(
        eq(results.subjectAssignmentId, assignmentId),
        eq(results.termId, termId),
      ),
    );
  return rows.map((r) => ({
    enrollmentId: r.enrollmentId,
    assessmentTypeId: r.assessmentTypeId,
    score: Number(r.score),
  }));
}

export async function getResultsByEnrollmentTerm(
  enrollmentId: string,
  termId: string,
) {
  return db
    .select()
    .from(results)
    .where(
      and(
        eq(results.enrollmentId, enrollmentId),
        eq(results.termId, termId),
      ),
    );
}

// ---------------------------------------------------------------------------
// Report-card data assembly
// ---------------------------------------------------------------------------

export type ClassAssignment = {
  assignmentId: string;
  subjectName: string;
};

export async function getClassAssignments(
  classId: string,
): Promise<ClassAssignment[]> {
  const rows = await db
    .select({
      assignmentId: subjectAssignments.id,
      subjectName: subjects.name,
    })
    .from(subjectAssignments)
    .innerJoin(subjects, eq(subjectAssignments.subjectId, subjects.id))
    .where(eq(subjectAssignments.classId, classId))
    .orderBy(asc(subjects.name));
  return rows;
}

export type ClassResultRow = {
  enrollmentId: string;
  subjectAssignmentId: string;
  assessmentTypeId: string;
  score: number;
};

export async function getClassResults(
  classId: string,
  termId: string,
): Promise<ClassResultRow[]> {
  const rows = await db
    .select({
      enrollmentId: results.enrollmentId,
      subjectAssignmentId: results.subjectAssignmentId,
      assessmentTypeId: results.assessmentTypeId,
      score: results.score,
    })
    .from(results)
    .innerJoin(
      subjectAssignments,
      eq(results.subjectAssignmentId, subjectAssignments.id),
    )
    .where(
      and(
        eq(subjectAssignments.classId, classId),
        eq(results.termId, termId),
      ),
    );
  return rows.map((r) => ({ ...r, score: Number(r.score) }));
}

// ---------------------------------------------------------------------------
// Admissions (Module B)
// ---------------------------------------------------------------------------

export async function getApplicationByRef(refNo: string) {
  const rows = await db
    .select({
      id: studentApplications.id,
      refNo: studentApplications.refNo,
      childFirstName: studentApplications.childFirstName,
      childLastName: studentApplications.childLastName,
      childDob: studentApplications.childDob,
      gender: studentApplications.gender,
      status: studentApplications.status,
      adminNotes: studentApplications.adminNotes,
      createdAt: studentApplications.createdAt,
      className: classes.name,
    })
    .from(studentApplications)
    .leftJoin(classes, eq(studentApplications.appliedClassId, classes.id))
    .where(eq(studentApplications.refNo, refNo.trim()))
    .limit(1);
  return rows[0] ?? null;
}

export async function listApplications(opts?: {
  status?: string;
  q?: string;
}) {
  const conds = [];
  if (opts?.status) {
    conds.push(
      eq(
        studentApplications.status,
        opts.status as typeof studentApplications.status.enumValues[number],
      ),
    );
  }
  if (opts?.q) {
    const like = `%${opts.q}%`;
    conds.push(
      sql`(${studentApplications.refNo} ilike ${like} or ${studentApplications.childFirstName} ilike ${like} or ${studentApplications.childLastName} ilike ${like} or ${studentApplications.guardianPhone} ilike ${like})`,
    );
  }
  const rows = await db
    .select({
      id: studentApplications.id,
      refNo: studentApplications.refNo,
      childName: sql<string>`concat(${studentApplications.childFirstName}, ' ', ${studentApplications.childLastName})`,
      guardianName: sql<string>`concat(${studentApplications.guardianFirstName}, ' ', ${studentApplications.guardianLastName})`,
      guardianPhone: studentApplications.guardianPhone,
      status: studentApplications.status,
      createdAt: studentApplications.createdAt,
      className: classes.name,
    })
    .from(studentApplications)
    .leftJoin(classes, eq(studentApplications.appliedClassId, classes.id))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(studentApplications.createdAt));
  return rows;
}

export async function getApplicationDetail(id: string) {
  const rows = await db
    .select()
    .from(studentApplications)
    .where(eq(studentApplications.id, id))
    .limit(1);
  const app = rows[0];
  if (!app) return null;
  const docs = await db
    .select()
    .from(applicationDocuments)
    .where(eq(applicationDocuments.applicationId, id))
    .orderBy(asc(applicationDocuments.docType));
  const cls = await getClassById(app.appliedClassId);
  return { app, docs, className: cls?.name ?? null, levelName: cls?.levelName ?? null };
}

// ---------------------------------------------------------------------------
// Recruitment (Module D)
// ---------------------------------------------------------------------------

export async function listOpenVacancies() {
  return db
    .select()
    .from(vacancies)
    .where(eq(vacancies.status, "OPEN"))
    .orderBy(desc(vacancies.createdAt));
}

export async function getVacancy(id: string) {
  const rows = await db
    .select()
    .from(vacancies)
    .where(eq(vacancies.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export async function listVacanciesAll() {
  return db.select().from(vacancies).orderBy(desc(vacancies.createdAt));
}

export async function listTeacherApplications(opts?: {
  status?: string;
  vacancyId?: string;
}) {
  const conds = [];
  if (opts?.status) {
    conds.push(
      eq(
        teacherApplications.status,
        opts.status as typeof teacherApplications.status.enumValues[number],
      ),
    );
  }
  if (opts?.vacancyId) {
    conds.push(eq(teacherApplications.vacancyId, opts.vacancyId));
  }
  const rows = await db
    .select({
      id: teacherApplications.id,
      refNo: teacherApplications.refNo,
      name: sql<string>`concat(${teacherApplications.firstName}, ' ', ${teacherApplications.lastName})`,
      email: teacherApplications.email,
      phone: teacherApplications.phone,
      status: teacherApplications.status,
      createdAt: teacherApplications.createdAt,
      vacancyTitle: vacancies.title,
      vacancyId: teacherApplications.vacancyId,
    })
    .from(teacherApplications)
    .leftJoin(vacancies, eq(teacherApplications.vacancyId, vacancies.id))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(teacherApplications.createdAt));
  return rows;
}

export async function getTeacherApplicationDetail(id: string) {
  const rows = await db
    .select()
    .from(teacherApplications)
    .where(eq(teacherApplications.id, id))
    .limit(1);
  const app = rows[0];
  if (!app) return null;
  const vac = await getVacancy(app.vacancyId);
  return { app, vacancy: vac };
}

// ---------------------------------------------------------------------------
// News (Module A)
// ---------------------------------------------------------------------------

export async function listNews(limit = 20) {
  return db
    .select()
    .from(newsPosts)
    .orderBy(desc(newsPosts.publishedAt))
    .limit(limit);
}

export async function getNewsBySlug(slug: string) {
  const rows = await db
    .select()
    .from(newsPosts)
    .where(eq(newsPosts.slug, slug))
    .limit(1);
  return rows[0] ?? null;
}

// ---------------------------------------------------------------------------
// Student profile detail (Module C)
// ---------------------------------------------------------------------------

export async function getStudentProfileDetail(studentId: string) {
  const rows = await db
    .select()
    .from(studentProfiles)
    .where(eq(studentProfiles.id, studentId))
    .limit(1);
  const profile = rows[0];
  if (!profile) return null;

  const userRows = await db
    .select()
    .from(users)
    .where(eq(users.id, profile.userId))
    .limit(1);

  const history = await db
    .select({
      sessionId: enrollments.sessionId,
      sessionName: academicSessions.name,
      className: classes.name,
      enrolledAt: enrollments.createdAt,
    })
    .from(enrollments)
    .innerJoin(
      academicSessions,
      eq(enrollments.sessionId, academicSessions.id),
    )
    .leftJoin(classes, eq(enrollments.classId, classes.id))
    .where(eq(enrollments.studentId, studentId))
    .orderBy(desc(academicSessions.startDate));

  return { profile, user: userRows[0] ?? null, history };
}
