import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import {
  users,
  academicSessions,
  terms,
  levelGroups,
  levels,
  subjects,
  classes,
  assessmentTypes,
  gradingScales,
  newsPosts,
} from "./schema";

const connectionString =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL_NON_POOLING ??
  process.env.POSTGRES_PRISMA_URL ??
  process.env.POSTGRES_URL ??
  "postgresql://localhost:5432/school_mgnt";
const client = postgres(connectionString);
const db = drizzle(client);

async function main() {
  // 1. Admin user
  const adminEmail = "admin@school.edu";
  const existingAdmin = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, adminEmail))
    .limit(1);

  if (existingAdmin.length === 0) {
    await db.insert(users).values({
      email: adminEmail,
      passwordHash: await bcrypt.hash("ChangeMe123!", 12),
      role: "SUPER_ADMIN",
      firstName: "School",
      lastName: "Administrator",
    });
    console.log(`Seeded admin -> ${adminEmail} / ChangeMe123!`);
  } else {
    console.log("Admin user already exists, skipping.");
  }

  // 2. Academic session + terms (configurable; example uses the Nigerian 3-term pattern)
  const sessionName = "2025/2026";
  const sessionRows = await db
    .select({ id: academicSessions.id })
    .from(academicSessions)
    .where(eq(academicSessions.name, sessionName))
    .limit(1);

  let sessionId: string;
  if (sessionRows.length === 0) {
    const inserted = await db
      .insert(academicSessions)
      .values({
        name: sessionName,
        startDate: new Date("2025-09-01"),
        endDate: new Date("2026-07-31"),
        isCurrent: true,
      })
      .returning({ id: academicSessions.id });
    sessionId = inserted[0].id;

    await db.insert(terms).values([
      { sessionId, name: "First Term", sortOrder: 1 },
      { sessionId, name: "Second Term", sortOrder: 2 },
      { sessionId, name: "Third Term", sortOrder: 3 },
    ]);
  } else {
    sessionId = sessionRows[0].id;
  }

  // 3. Level groups + levels (configurable; example uses JSS / SS)
  const groups: Array<{ name: string; levels: string[] }> = [
    { name: "JSS", levels: ["JSS 1", "JSS 2", "JSS 3"] },
    { name: "SS", levels: ["SS 1", "SS 2", "SS 3"] },
  ];
  for (let i = 0; i < groups.length; i++) {
    const group = groups[i];
    const g = await db
      .select({ id: levelGroups.id })
      .from(levelGroups)
      .where(eq(levelGroups.name, group.name))
      .limit(1);

    let groupId: string;
    if (g.length === 0) {
      const inserted = await db
        .insert(levelGroups)
        .values({ name: group.name, sortOrder: i + 1 })
        .returning({ id: levelGroups.id });
      groupId = inserted[0].id;
    } else {
      groupId = g[0].id;
    }

    for (let j = 0; j < group.levels.length; j++) {
      const levelName = group.levels[j];
      const existing = await db
        .select({ id: levels.id })
        .from(levels)
        .where(eq(levels.name, levelName))
        .limit(1);
      if (existing.length === 0) {
        await db
          .insert(levels)
          .values({ name: levelName, levelGroupId: groupId, sortOrder: j + 1 });
      }
    }
  }

  // 4. Subjects
  const subjectNames = [
    "Mathematics",
    "English Language",
    "Basic Science",
    "Social Studies",
    "Civic Education",
  ];
  for (const name of subjectNames) {
    const existing = await db
      .select({ id: subjects.id })
      .from(subjects)
      .where(eq(subjects.name, name))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(subjects).values({ name });
    }
  }

  // 5. One class per level for the current session (so enrollment has targets).
  const levelRows = await db
    .select({ id: levels.id, name: levels.name })
    .from(levels)
    .orderBy(levels.sortOrder);
  for (const level of levelRows) {
    const existing = await db
      .select({ id: classes.id })
      .from(classes)
      .where(eq(classes.levelId, level.id))
      .limit(1);
    if (existing.length === 0) {
      await db
        .insert(classes)
        .values({ name: level.name, levelId: level.id, sessionId });
    }
  }

  // 6. Assessment types (raw-mark components that sum to a subject total).
  const assessmentDefs = [
    { name: "Continuous Assessment", maxScore: 40 },
    { name: "Exam", maxScore: 60 },
  ];
  for (const def of assessmentDefs) {
    const existing = await db
      .select({ id: assessmentTypes.id })
      .from(assessmentTypes)
      .where(eq(assessmentTypes.name, def.name))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(assessmentTypes).values(def);
    }
  }

  // 7. Grading scale (percentage bands → grade / remark / points).
  const scaleDefs = [
    { name: "A", minScore: 70, maxScore: 100, grade: "A", remark: "Excellent", points: 5 },
    { name: "B", minScore: 60, maxScore: 69.99, grade: "B", remark: "Very Good", points: 4 },
    { name: "C", minScore: 50, maxScore: 59.99, grade: "C", remark: "Good", points: 3 },
    { name: "D", minScore: 45, maxScore: 49.99, grade: "D", remark: "Fair", points: 2 },
    { name: "E", minScore: 40, maxScore: 44.99, grade: "E", remark: "Pass", points: 1 },
    { name: "F", minScore: 0, maxScore: 39.99, grade: "F", remark: "Fail", points: 0 },
  ];
  for (const def of scaleDefs) {
    const existing = await db
      .select({ id: gradingScales.id })
      .from(gradingScales)
      .where(eq(gradingScales.grade, def.grade))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(gradingScales).values(def);
    }
  }

  // 7b. Officer accounts for the Phase 1 modules (idempotent by email).
  const officerDefs = [
    { email: "admissions@school.edu", firstName: "Admission", lastName: "Officer", role: "ADMISSION_OFFICER" as const },
    { email: "recruitment@school.edu", firstName: "Recruitment", lastName: "Officer", role: "RECRUITMENT_OFFICER" as const },
    { email: "content@school.edu", firstName: "Content", lastName: "Admin", role: "CONTENT_ADMIN" as const },
    { email: "finance@school.edu", firstName: "Finance", lastName: "Officer", role: "FINANCE_OFFICER" as const },
  ];
  for (const def of officerDefs) {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, def.email))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(users).values({
        email: def.email,
        passwordHash: await bcrypt.hash("ChangeMe123!", 10),
        role: def.role,
        firstName: def.firstName,
        lastName: def.lastName,
      });
    }
  }

  // 8. Welcome news post for the public site (idempotent by slug).
  const newsDefs = [
    {
      title: "New session admissions now open",
      slug: "admissions-open",
      excerpt:
        "Applications for the new academic session are now being accepted online.",
      body: "We are delighted to announce that admissions for the new academic session are now open. Parents and guardians can submit applications online via the Admissions portal, or visit the school office for assisted registration. Please review the admission requirements before applying.",
    },
  ];
  for (const def of newsDefs) {
    const existing = await db
      .select({ id: newsPosts.id })
      .from(newsPosts)
      .where(eq(newsPosts.slug, def.slug))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(newsPosts).values(def);
    }
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => client.end());
