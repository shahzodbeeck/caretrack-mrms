import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { matchesSearch, paginate } from "../../utils/helpers";
import { asyncHandler } from "../../middleware/error";
import { hashPassword } from "../../utils/password";
import {
  patientListInclude,
  patientProfileInclude,
  toPatient,
  toPatientList,
  toPatientProfile,
} from "./patient.serializer";

const patientBase: Prisma.UserWhereInput = {
  deleted: false,
  userJobs: { some: { job: { name: "patient" } } },
};

function applyFilters(req: Request): Prisma.UserWhereInput {
  const where: Prisma.UserWhereInput = { ...patientBase };
  if (req.query.branch) where.branchId = Number(req.query.branch);
  if (req.query.assigned_doctor) where.assignedDoctorId = Number(req.query.assigned_doctor);
  return where;
}

function searchPatients<T extends { name: string; surname: string; phoneNumber: string; userId: bigint | null }>(
  items: T[],
  search: string
): T[] {
  if (!search) return items;
  return items.filter((u) =>
    matchesSearch(search, [u.name, u.surname, u.phoneNumber, u.userId ? String(u.userId) : ""])
  );
}

/** GET /api/user/patient/ — minimal PatientSerializer */
export const listPatientsMinimal = asyncHandler(async (req: Request, res: Response) => {
  const search = (req.query.search as string) ?? "";
  let patients = await prisma.user.findMany({ where: applyFilters(req), orderBy: { name: "asc" } });
  patients = searchPatients(patients, search);
  res.json(paginate(req, patients.map(toPatient)));
});

/** GET /api/user/patient/list/ — PatientListSerializer (+ filter_paid) */
export const listPatients = asyncHandler(async (req: Request, res: Response) => {
  const search = (req.query.search as string) ?? "";
  const where = applyFilters(req);

  const filterPaid = req.query.filter_paid;
  if (filterPaid === "true") where.userJobs = { some: { job: { name: "patient" }, paid: true } };
  else if (filterPaid === "false") where.userJobs = { some: { job: { name: "patient" }, paid: false } };

  let patients = await prisma.user.findMany({
    where,
    include: patientListInclude,
    orderBy: { name: "asc" },
  });
  patients = searchPatients(patients, search);
  res.json(paginate(req, patients.map(toPatientList)));
});

/** GET /api/user/patient/profile/:id/ */
export const retrievePatientProfile = asyncHandler(async (req: Request, res: Response) => {
  const patient = await prisma.user.findFirst({
    where: { id: Number(req.params.id), ...patientBase },
    include: patientProfileInclude,
  });
  if (!patient) return res.status(404).json({ detail: "Not found." });
  res.json(toPatientProfile(patient));
});

/** PATCH/PUT /api/user/patient/profile/:id/ */
export const updatePatientProfile = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body ?? {};
  const data: Prisma.UserUncheckedUpdateInput = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.surname !== undefined) data.surname = body.surname;
  if (body.phone_number !== undefined) data.phoneNumber = body.phone_number;
  if (body.address !== undefined) data.address = body.address;
  if (body.sex !== undefined) data.sex = body.sex;
  if (body.weight !== undefined) data.weight = Number(body.weight);
  if (body.height !== undefined) data.height = Number(body.height);
  if (body.blood_group !== undefined) data.bloodGroup = body.blood_group;
  if (body.blood_type !== undefined) data.bloodType = body.blood_type;
  if (body.assigned_doctor !== undefined) data.assignedDoctorId = body.assigned_doctor || null;
  if (body.birth_date !== undefined) data.birthDate = body.birth_date ? new Date(body.birth_date) : null;

  await prisma.user.update({ where: { id: Number(req.params.id) }, data });
  const patient = await prisma.user.findFirst({
    where: { id: Number(req.params.id), ...patientBase },
    include: patientProfileInclude,
  });
  if (!patient) return res.status(404).json({ detail: "Not found." });
  res.json(toPatientProfile(patient));
});

/** POST /api/user/patient/ — register a new patient (admin or reception) */
export const createPatient = asyncHandler(async (req: Request, res: Response) => {
  const b = req.body ?? {};
  if (!b.name || !b.surname) {
    return res.status(400).json({ detail: "name and surname are required." });
  }

  const patientJob = await prisma.job.findFirst({ where: { name: "patient" } });
  const username = `patient_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
  const password = await hashPassword("patient123");

  const patient = await prisma.user.create({
    data: {
      username,
      password,
      name: b.name,
      surname: b.surname,
      phoneNumber: b.phone_number ?? "",
      birthDate: b.birth_date ? new Date(b.birth_date) : null,
      sex: b.sex ?? "",
      address: b.address ?? "",
      bloodGroup: b.blood_group ?? "",
      bloodType: b.blood_type ?? "",
      weight: b.weight ? Number(b.weight) : 0,
      height: b.height ? Number(b.height) : 0,
      branchId: b.branch ? Number(b.branch) : req.user?.branchId ?? null,
      assignedDoctorId: b.assigned_doctor ? Number(b.assigned_doctor) : null,
      isStaff: false,
      userId: BigInt(Math.floor(Math.random() * 90000000) + 10000000),
      userJobs: patientJob ? { create: [{ jobId: patientJob.id }] } : undefined,
    },
    include: patientListInclude,
  });

  res.status(201).json(toPatientList(patient));
});

/** DELETE /api/user/patient/delete/:id/ — soft delete */
export const deletePatient = asyncHandler(async (req: Request, res: Response) => {
  await prisma.user.update({ where: { id: Number(req.params.id) }, data: { deleted: true } });
  res.status(200).json({ message: "Patient deleted successfully" });
});
