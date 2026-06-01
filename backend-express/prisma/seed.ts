import { PrismaClient } from "@prisma/client";
import { faker } from "@faker-js/faker";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SPECIALTIES = [
  "cardiology", "neurology", "dermatology", "orthopaedics",
  "general_practice", "pediatrics", "surgery",
];
const DEPARTMENTS = [
  "Cardiology", "Neurology", "Dermatology", "Orthopaedics", "General Practice", "Pediatrics",
];
const SEVERITIES = ["mild", "moderate", "severe", "critical"];
const ICD_CODES: [string, string][] = [
  ["J06.9", "Upper respiratory infection"],
  ["I10", "Essential hypertension"],
  ["E11", "Type 2 diabetes mellitus"],
  ["M54.5", "Low back pain"],
  ["K21.0", "Gastroesophageal reflux disease"],
  ["J45", "Asthma"],
  ["F32", "Major depressive disorder"],
  ["N39.0", "Urinary tract infection"],
  ["L30.9", "Dermatitis"],
  ["G43", "Migraine"],
  ["J18.9", "Pneumonia"],
  ["I25.10", "Coronary artery disease"],
  ["E78.5", "Hyperlipidemia"],
  ["K58", "Irritable bowel syndrome"],
  ["M79.3", "Panniculitis"],
];

const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

async function main() {
  console.log("Seeding MRMS database...");

  // Clean slate (respecting FK order)
  await prisma.disease.deleteMany();
  await prisma.userJobs.deleteMany();
  await prisma.user.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.department.deleteMany();
  await prisma.branch.deleteMany();
  await prisma.location.deleteMany();
  await prisma.job.deleteMany();

  // 1. Locations + Branches
  const locations = [];
  for (let i = 0; i < 3; i++) {
    locations.push(await prisma.location.create({ data: { name: faker.location.city() } }));
  }
  const branches = [];
  for (let i = 0; i < 5; i++) {
    branches.push(
      await prisma.branch.create({
        data: {
          name: `${faker.company.name()} Branch`,
          locationId: pick(locations).id,
          starts: "08:00",
          ends: "20:00",
          phoneNumber: faker.phone.number(),
          ipAddress: faker.internet.ipv4(),
          main: i === 0,
        },
      })
    );
  }
  console.log(`Created ${branches.length} branches.`);

  // 2. Jobs (roles)
  const jobNames = ["reception", "admin", "operator", "mainAdmin", "patient", "doctor", "nurse", "clinician"];
  const jobs: Record<string, { id: number }> = {};
  for (const name of jobNames) {
    jobs[name] = await prisma.job.create({ data: { name, hasClient: name === "doctor" } });
  }
  console.log("Created jobs.");

  // 3. Departments
  const departments = [];
  for (const name of DEPARTMENTS) {
    departments.push(await prisma.department.create({ data: { name } }));
  }

  // 4. Doctors
  const doctors = [];
  for (let i = 0; i < 15; i++) {
    const spec = pick(SPECIALTIES);
    const dept =
      departments.find((d) => d.name.toLowerCase().replace(/ /g, "_") === spec) ?? pick(departments);
    doctors.push(
      await prisma.doctor.create({
        data: {
          firstName: faker.person.firstName(),
          lastName: faker.person.lastName(),
          specialty: spec,
          departmentId: dept.id,
          phone: faker.phone.number(),
          email: faker.internet.email(),
          branchId: pick(branches).id,
        },
      })
    );
  }
  console.log(`Created ${doctors.length} doctors.`);

  const hash = (pw: string) => bcrypt.hashSync(pw, 10);

  // 5. Known accounts for RBAC testing
  await prisma.user.create({
    data: {
      username: "admin", password: hash("admin123"), name: "System", surname: "Administrator",
      phoneNumber: faker.phone.number(), sex: "Erkak", branchId: branches[0].id, isStaff: true,
      userId: BigInt(randInt(10000000, 99999999)),
      userJobs: { create: [{ jobId: jobs["admin"].id }] },
    },
  });
  await prisma.user.create({
    data: {
      username: "clinician", password: hash("clinician123"), name: "Clinic", surname: "Doctor",
      phoneNumber: faker.phone.number(), sex: "Ayol", branchId: branches[0].id, isStaff: true,
      userId: BigInt(randInt(10000000, 99999999)),
      userJobs: { create: [{ jobId: jobs["clinician"].id }] },
    },
  });
  await prisma.user.create({
    data: {
      username: "reception", password: hash("reception123"), name: "Front", surname: "Desk",
      phoneNumber: faker.phone.number(), sex: "Ayol", branchId: branches[0].id, isStaff: true,
      userId: BigInt(randInt(10000000, 99999999)),
      userJobs: { create: [{ jobId: jobs["reception"].id }] },
    },
  });
  console.log("Created admin / clinician / reception accounts.");

  // 5b. A login account for every doctor (so doctors can sign in). role = doctor.
  //     Known demo account: doctor / doctor123
  await prisma.user.create({
    data: {
      username: "doctor", password: hash("doctor123"), name: "Demo", surname: "Doctor",
      phoneNumber: faker.phone.number(), sex: "Erkak", branchId: branches[0].id, isStaff: true,
      userId: BigInt(randInt(10000000, 99999999)),
      userJobs: { create: [{ jobId: jobs["doctor"].id }] },
    },
  });
  for (let i = 0; i < doctors.length; i++) {
    const d = doctors[i];
    await prisma.user.create({
      data: {
        username: `dr.${d.lastName.toLowerCase().replace(/[^a-z]/g, "")}${i + 1}`,
        password: hash("doctor123"),
        name: d.firstName,
        surname: d.lastName,
        phoneNumber: d.phone,
        email: d.email,
        sex: pick(["Erkak", "Ayol"]),
        branchId: d.branchId ?? branches[0].id,
        isStaff: true,
        userId: BigInt(randInt(10000000, 99999999)),
        userJobs: { create: [{ jobId: jobs["doctor"].id }] },
      },
    });
  }
  console.log(`Created ${doctors.length + 1} doctor login accounts (password: doctor123).`);

  // 6. Random staff
  for (let i = 0; i < 18; i++) {
    const role = pick(["reception", "operator", "doctor", "nurse", "clinician"]);
    await prisma.user.create({
      data: {
        username: `${role}_${i}_${faker.internet.username().toLowerCase()}`,
        password: hash("password123"),
        name: faker.person.firstName(),
        surname: faker.person.lastName(),
        birthDate: faker.date.birthdate({ min: 22, max: 60, mode: "age" }),
        phoneNumber: faker.phone.number(),
        address: faker.location.streetAddress(),
        sex: pick(["Erkak", "Ayol"]),
        passportSeries: faker.string.alpha({ length: 2, casing: "upper" }),
        passportNumber: faker.string.numeric(7),
        branchId: pick(branches).id,
        isStaff: true,
        userId: BigInt(randInt(10000000, 99999999)),
        userJobs: { create: [{ jobId: jobs[role].id }] },
      },
    });
  }

  // 7. Patients (50)
  const patients = [];
  for (let i = 0; i < 50; i++) {
    const assigned = Math.random() > 0.3 ? pick(doctors) : null;
    const patient = await prisma.user.create({
      data: {
        username: `patient_${i}_${faker.internet.username().toLowerCase()}`,
        password: hash("password123"),
        name: faker.person.firstName(),
        surname: faker.person.lastName(),
        birthDate: faker.date.birthdate({ min: 1, max: 90, mode: "age" }),
        phoneNumber: faker.phone.number(),
        address: faker.location.streetAddress(),
        sex: pick(["Erkak", "Ayol"]),
        bloodGroup: pick(["I", "II", "III", "IV"]),
        bloodType: pick(["+", "-"]),
        weight: randInt(5, 120),
        height: randInt(50, 200),
        branchId: pick(branches).id,
        isStaff: false,
        assignedDoctorId: assigned?.id ?? null,
        userId: BigInt(randInt(10000000, 99999999)),
        userJobs: { create: [{ jobId: jobs["patient"].id, paid: Math.random() > 0.5 }] },
      },
    });
    patients.push(patient);
  }
  console.log(`Created ${patients.length} patients.`);

  // 8. Diseases (60)
  for (let i = 0; i < 60; i++) {
    const [icd, name] = pick(ICD_CODES);
    await prisma.disease.create({
      data: {
        icdCode: icd,
        name,
        description: faker.lorem.sentence(),
        severity: pick(SEVERITIES),
        patientId: pick(patients).id,
        doctorId: pick(doctors).id,
        notes: Math.random() > 0.5 ? faker.lorem.sentence() : "",
      },
    });
  }
  console.log("Created 60 diagnoses.");

  console.log("Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
