import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { matchesSearch, paginate } from "../../utils/helpers";
import { asyncHandler } from "../../middleware/error";
import { doctorInclude, toDoctorDetail, toDoctorList } from "./doctor.serializer";
import { patientListInclude, toPatientList } from "../patients/patient.serializer";

/** Map snake_case request body → Prisma fields (create/update). */
function mapDoctorBody(body: any): Prisma.DoctorUncheckedCreateInput | Prisma.DoctorUncheckedUpdateInput {
  const data: any = {};
  if (body.first_name !== undefined) data.firstName = body.first_name;
  if (body.last_name !== undefined) data.lastName = body.last_name;
  if (body.specialty !== undefined) data.specialty = body.specialty;
  if (body.department !== undefined) data.departmentId = body.department || null;
  if (body.phone !== undefined) data.phone = body.phone ?? "";
  if (body.email !== undefined) data.email = body.email ?? "";
  if (body.photo !== undefined) data.photo = body.photo;
  if (body.branch !== undefined) data.branchId = body.branch || null;
  if (body.is_active !== undefined) data.isActive = body.is_active;
  return data;
}

export const listDoctors = asyncHandler(async (req: Request, res: Response) => {
  const search = (req.query.search as string) ?? "";
  const where: Prisma.DoctorWhereInput = { isActive: true };
  if (req.query.specialty) where.specialty = req.query.specialty as string;
  if (req.query.department) where.departmentId = Number(req.query.department);
  if (req.query.branch) where.branchId = Number(req.query.branch);
  if (req.query.is_active !== undefined) where.isActive = req.query.is_active === "true";

  let doctors = await prisma.doctor.findMany({
    where,
    include: doctorInclude,
    orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
  });

  if (search) {
    doctors = doctors.filter((d) =>
      matchesSearch(search, [d.firstName, d.lastName, d.specialty, d.phone, d.email])
    );
  }

  res.json(paginate(req, doctors.map(toDoctorList)));
});

export const retrieveDoctor = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await prisma.doctor.findUnique({
    where: { id: Number(req.params.id) },
    include: doctorInclude,
  });
  if (!doctor) return res.status(404).json({ detail: "Not found." });
  res.json(toDoctorDetail(doctor));
});

export const createDoctor = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await prisma.doctor.create({
    data: mapDoctorBody(req.body) as Prisma.DoctorUncheckedCreateInput,
    include: doctorInclude,
  });
  res.status(201).json(toDoctorDetail(doctor));
});

export const updateDoctor = asyncHandler(async (req: Request, res: Response) => {
  const doctor = await prisma.doctor.update({
    where: { id: Number(req.params.id) },
    data: mapDoctorBody(req.body),
    include: doctorInclude,
  });
  res.json(toDoctorDetail(doctor));
});

export const deleteDoctor = asyncHandler(async (req: Request, res: Response) => {
  await prisma.doctor.update({
    where: { id: Number(req.params.id) },
    data: { isActive: false },
  });
  res.status(204).send();
});

export const doctorPatients = asyncHandler(async (req: Request, res: Response) => {
  const patients = await prisma.user.findMany({
    where: { assignedDoctorId: Number(req.params.id), deleted: false },
    include: patientListInclude,
  });
  res.json(patients.map(toPatientList));
});
