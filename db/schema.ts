import { randomUUID } from "node:crypto";
import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  boolean,
  integer,
  date as pgDate,
  real,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { InferSelectModel, InferInsertModel } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------
// Locale-specific data (level names, term count, grading) is stored as ROWS,
// not hardcoded, so the same schema serves the Nigerian (JSS/SS) system and any
// other secondary-school system.
export const roleEnum = pgEnum("role", [
  "SUPER_ADMIN",
  "ADMIN",
  "TEACHER",
  "STUDENT",
  "PARENT",
  "ADMISSION_OFFICER",
  "RECRUITMENT_OFFICER",
  "FINANCE_OFFICER",
  "CONTENT_ADMIN",
]);

export const attendanceStatusEnum = pgEnum("attendance_status", [
  "PRESENT",
  "ABSENT",
  "LATE",
  "EXCUSED",
]);

export type Role = (typeof roleEnum.enumValues)[number];

export const studentStatusEnum = pgEnum("student_status", [
  "ACTIVE",
  "GRADUATED",
  "WITHDRAWN",
  "SUSPENDED",
]);

export const applicationStatusEnum = pgEnum("application_status", [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ADDITIONAL_INFO_REQUIRED",
  "APPROVED",
  "REJECTED",
  "ENROLLED",
]);

export const vacancyStatusEnum = pgEnum("vacancy_status", ["OPEN", "CLOSED"]);

export const teacherApplicationStatusEnum = pgEnum(
  "teacher_application_status",
  [
    "SUBMITTED",
    "UNDER_REVIEW",
    "SHORTLISTED",
    "INTERVIEW_SCHEDULED",
    "SELECTED",
    "UNSUCCESSFUL",
    "WITHDRAWN",
  ],
);

// ---------------------------------------------------------------------------
// Users & profiles
// ---------------------------------------------------------------------------
export const users = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const teacherProfiles = pgTable("teacher_profiles", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  employeeNo: text("employee_no").unique(),
  qualification: text("qualification"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const studentProfiles = pgTable("student_profiles", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  admissionNo: text("admission_no").notNull().unique(),
  dateOfBirth: timestamp("date_of_birth"),
  gender: text("gender"),
  address: text("address"),
  // Phase 1 (Module C) — full manual registration profile.
  status: studentStatusEnum("status").notNull().default("ACTIVE"),
  photoPath: text("photo_path"),
  previousSchool: text("previous_school"),
  admissionDate: pgDate("admission_date"),
  fatherName: text("father_name"),
  motherName: text("mother_name"),
  guardianName: text("guardian_name"),
  guardianPhone: text("guardian_phone"),
  altPhone: text("alt_phone"),
  guardianEmail: text("guardian_email"),
  guardianAddress: text("guardian_address"),
  emergencyContact: text("emergency_contact"),
  medicalNotes: text("medical_notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const parentProfiles = pgTable("parent_profiles", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  occupation: text("occupation"),
  address: text("address"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const guardianLinks = pgTable(
  "guardian_links",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    parentId: text("parent_id")
      .notNull()
      .references(() => parentProfiles.id, { onDelete: "cascade" }),
    studentId: text("student_id")
      .notNull()
      .references(() => studentProfiles.id, { onDelete: "cascade" }),
    relationship: text("relationship").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("guardian_links_parent_student_uniq").on(t.parentId, t.studentId)],
);

// ---------------------------------------------------------------------------
// Academic structure (configurable)
// ---------------------------------------------------------------------------
export const academicSessions = pgTable("academic_sessions", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  name: text("name").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  isCurrent: boolean("is_current").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const terms = pgTable(
  "terms",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    sessionId: text("session_id")
      .notNull()
      .references(() => academicSessions.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    sortOrder: integer("sort_order").notNull(),
    startDate: timestamp("start_date"),
    endDate: timestamp("end_date"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("terms_session_name_uniq").on(t.sessionId, t.name)],
);

export const levelGroups = pgTable("level_groups", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  name: text("name").notNull(),
  sortOrder: integer("sort_order").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const levels = pgTable(
  "levels",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    name: text("name").notNull(),
    levelGroupId: text("level_group_id")
      .notNull()
      .references(() => levelGroups.id, { onDelete: "cascade" }),
    sortOrder: integer("sort_order").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("levels_group_name_uniq").on(t.levelGroupId, t.name)],
);

export const classes = pgTable(
  "classes",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    name: text("name").notNull(),
    levelId: text("level_id")
      .notNull()
      .references(() => levels.id, { onDelete: "cascade" }),
    sessionId: text("session_id")
      .notNull()
      .references(() => academicSessions.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) =>
    [uniqueIndex("classes_level_name_session_uniq").on(t.levelId, t.name, t.sessionId)],
);

export const subjects = pgTable("subjects", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  name: text("name").notNull(),
  code: text("code").unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Enrollment, teaching assignments, attendance, results
// ---------------------------------------------------------------------------
export const enrollments = pgTable(
  "enrollments",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    studentId: text("student_id")
      .notNull()
      .references(() => studentProfiles.id, { onDelete: "cascade" }),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    sessionId: text("session_id")
      .notNull()
      .references(() => academicSessions.id, { onDelete: "cascade" }),
    enrollmentDate: timestamp("enrollment_date").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("enrollments_student_session_uniq").on(t.studentId, t.sessionId)],
);

export const subjectAssignments = pgTable(
  "subject_assignments",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    teacherId: text("teacher_id")
      .notNull()
      .references(() => teacherProfiles.id, { onDelete: "cascade" }),
    subjectId: text("subject_id")
      .notNull()
      .references(() => subjects.id, { onDelete: "cascade" }),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    sessionId: text("session_id")
      .notNull()
      .references(() => academicSessions.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) =>
    [
      uniqueIndex("subject_assignments_uniq").on(
        t.subjectId,
        t.classId,
        t.sessionId,
      ),
    ],
);

export const attendanceRecords = pgTable(
  "attendance_records",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    classId: text("class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "cascade" }),
    studentId: text("student_id")
      .notNull()
      .references(() => studentProfiles.id, { onDelete: "cascade" }),
    date: pgDate("date").notNull(),
    status: attendanceStatusEnum("status").notNull().default("PRESENT"),
    markedById: text("marked_by_id").references(() => teacherProfiles.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) =>
    [uniqueIndex("attendance_records_uniq").on(t.classId, t.studentId, t.date)],
);

export const assessmentTypes = pgTable("assessment_types", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  name: text("name").notNull(),
  // Maximum raw mark obtainable for this component (e.g. CA = 40, Exam = 60).
  // Used as the denominator when computing a subject total / percentage.
  maxScore: real("max_score").notNull(),
  weight: integer("weight").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const results = pgTable(
  "results",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    enrollmentId: text("enrollment_id")
      .notNull()
      .references(() => enrollments.id, { onDelete: "cascade" }),
    subjectAssignmentId: text("subject_assignment_id")
      .notNull()
      .references(() => subjectAssignments.id, { onDelete: "cascade" }),
    assessmentTypeId: text("assessment_type_id")
      .notNull()
      .references(() => assessmentTypes.id, { onDelete: "cascade" }),
    termId: text("term_id")
      .notNull()
      .references(() => terms.id, { onDelete: "cascade" }),
    score: real("score").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) =>
    [
      uniqueIndex("results_uniq").on(
        t.enrollmentId,
        t.subjectAssignmentId,
        t.assessmentTypeId,
        t.termId,
      ),
    ],
);

export const gradingScales = pgTable("grading_scales", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  name: text("name").notNull(),
  minScore: real("min_score").notNull(),
  maxScore: real("max_score").notNull(),
  grade: text("grade").notNull(),
  remark: text("remark"),
  points: integer("points").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Module B — Student admissions (online applications)
// ---------------------------------------------------------------------------
export const studentApplications = pgTable(
  "student_applications",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    refNo: text("ref_no").notNull().unique(),
    childFirstName: text("child_first_name").notNull(),
    childLastName: text("child_last_name").notNull(),
    childDob: pgDate("child_dob").notNull(),
    gender: text("gender"),
    appliedClassId: text("applied_class_id")
      .notNull()
      .references(() => classes.id, { onDelete: "restrict" }),
    previousSchool: text("previous_school"),
    guardianFirstName: text("guardian_first_name").notNull(),
    guardianLastName: text("guardian_last_name").notNull(),
    guardianRelationship: text("guardian_relationship").notNull(),
    guardianPhone: text("guardian_phone").notNull(),
    guardianAltPhone: text("guardian_alt_phone"),
    guardianEmail: text("guardian_email"),
    guardianAddress: text("guardian_address").notNull(),
    emergencyContact: text("emergency_contact"),
    status: applicationStatusEnum("status").notNull().default("SUBMITTED"),
    adminNotes: text("admin_notes"),
    reviewedById: text("reviewed_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    enrolledStudentId: text("enrolled_student_id").references(
      () => studentProfiles.id,
      { onDelete: "set null" },
    ),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("student_applications_ref_uniq").on(t.refNo)],
);

export const applicationDocuments = pgTable(
  "application_documents",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    applicationId: text("application_id")
      .notNull()
      .references(() => studentApplications.id, { onDelete: "cascade" }),
    docType: text("doc_type").notNull(), // BIRTH_CERTIFICATE | PREVIOUS_REPORT | PASSPORT_PHOTO | OTHER
    originalName: text("original_name").notNull(),
    filePath: text("file_path").notNull(),
    verified: boolean("verified").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
);

// ---------------------------------------------------------------------------
// Module D — Teacher recruitment (vacancies & applications)
// ---------------------------------------------------------------------------
export const vacancies = pgTable(
  "vacancies",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    title: text("title").notNull(),
    description: text("description").notNull(),
    subjects: text("subjects"), // subject specialisation wanted
    qualifications: text("qualifications"),
    deadline: pgDate("deadline"),
    status: vacancyStatusEnum("status").notNull().default("OPEN"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
);

export const teacherApplications = pgTable(
  "teacher_applications",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    refNo: text("ref_no").notNull().unique(),
    vacancyId: text("vacancy_id")
      .notNull()
      .references(() => vacancies.id, { onDelete: "cascade" }),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    dateOfBirth: pgDate("date_of_birth"),
    gender: text("gender"),
    phone: text("phone").notNull(),
    email: text("email").notNull(),
    address: text("address"),
    subjectSpecialisation: text("subject_specialisation"),
    qualifications: text("qualifications").notNull(),
    certifications: text("certifications"),
    experienceYears: integer("experience_years"),
    previousInstitution: text("previous_institution"),
    cvPath: text("cv_path"),
    certificatePaths: text("certificate_paths").array(),
    photoPath: text("photo_path"),
    referees: text("referees"),
    status: teacherApplicationStatusEnum("status")
      .notNull()
      .default("SUBMITTED"),
    adminNotes: text("admin_notes"),
    reviewedById: text("reviewed_by_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("teacher_applications_ref_uniq").on(t.refNo)],
);

// ---------------------------------------------------------------------------
// Module A — Public website content
// ---------------------------------------------------------------------------
export const newsPosts = pgTable(
  "news_posts",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    excerpt: text("excerpt"),
    body: text("body").notNull(),
    publishedAt: timestamp("published_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
);

export const contactMessages = pgTable("contact_messages", {
  id: text("id").primaryKey().$defaultFn(() => randomUUID()),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  message: text("message").notNull(),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Derived model types
// ---------------------------------------------------------------------------
export type User = InferSelectModel<typeof users>;
export type NewUser = InferInsertModel<typeof users>;
export type StudentProfile = InferSelectModel<typeof studentProfiles>;
export type TeacherProfile = InferSelectModel<typeof teacherProfiles>;
export type Class = InferSelectModel<typeof classes>;
export type Subject = InferSelectModel<typeof subjects>;
export type Enrollment = InferSelectModel<typeof enrollments>;
export type SubjectAssignment = InferSelectModel<typeof subjectAssignments>;
export type AttendanceRecord = InferSelectModel<typeof attendanceRecords>;
export type Result = InferSelectModel<typeof results>;
export type GradingScale = InferSelectModel<typeof gradingScales>;
export type AcademicSession = InferSelectModel<typeof academicSessions>;
export type Term = InferSelectModel<typeof terms>;
export type Level = InferSelectModel<typeof levels>;
export type AssessmentType = InferSelectModel<typeof assessmentTypes>;
export type AttendanceStatus = (typeof attendanceStatusEnum.enumValues)[number];
