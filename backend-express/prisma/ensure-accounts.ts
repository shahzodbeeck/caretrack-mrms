// Idempotent: creates the known login accounts IF they are missing.
// Safe to run on a live database — it never deletes or overwrites existing data.
//   docker compose exec backend npm run accounts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ACCOUNTS = [
  { username: "admin",     password: "admin123",     role: "admin",     name: "System", surname: "Administrator" },
  { username: "clinician", password: "clinician123", role: "clinician", name: "Clinic", surname: "Doctor" },
  { username: "reception", password: "reception123", role: "reception", name: "Front",  surname: "Desk" },
  { username: "doctor",    password: "doctor123",    role: "doctor",    name: "Demo",   surname: "Doctor" },
];

async function main() {
  const branch = await prisma.branch.findFirst();

  for (const a of ACCOUNTS) {
    const existing = await prisma.user.findUnique({ where: { username: a.username } });
    if (existing) {
      console.log(`= ${a.username} already exists — skipped`);
      continue;
    }
    let job = await prisma.job.findFirst({ where: { name: a.role } });
    if (!job) job = await prisma.job.create({ data: { name: a.role, hasClient: a.role === "doctor" } });

    await prisma.user.create({
      data: {
        username: a.username,
        password: bcrypt.hashSync(a.password, 10),
        name: a.name,
        surname: a.surname,
        isStaff: true,
        branchId: branch?.id ?? null,
        userId: BigInt(Math.floor(Math.random() * 90000000) + 10000000),
        userJobs: { create: [{ jobId: job.id }] },
      },
    });
    console.log(`+ created ${a.username} / ${a.password}  (role: ${a.role})`);
  }
  console.log("Done.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
