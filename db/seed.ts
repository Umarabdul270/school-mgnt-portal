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

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => client.end());
