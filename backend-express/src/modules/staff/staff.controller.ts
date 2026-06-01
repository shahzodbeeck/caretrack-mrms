import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { asyncHandler } from "../../middleware/error";
import { calculateAge, dateOnly, paginate } from "../../utils/helpers";
import { hashPassword } from "../../utils/password";

const staffInclude = { userJobs: { include: { job: true } } } satisfies Prisma.UserInclude;
type StaffUser = Prisma.UserGetPayload<{ include: typeof staffInclude }>;

/** StaffSerializerGet */
function toStaff(u: StaffUser) {
  return {
    id: u.id,
    name: u.name,
    surname: u.surname,
    birth_date: dateOnly(u.birthDate),
    phone_number: u.phoneNumber,
    address: u.address,
    password: u.password,
    sex: u.sex,
    branch: u.branchId,
    username: u.username,
    email: u.email,
    passport_series: u.passportSeries,
    passport_number: u.passportNumber,
    job: u.userJobs[0]?.job.name ?? null,
    age: calculateAge(u.birthDate),
    photo: u.photo,
  };
}

function mapStaffBody(body: any): Prisma.UserUncheckedUpdateInput {
  const data: Prisma.UserUncheckedUpdateInput = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.surname !== undefined) data.surname = body.surname;
  if (body.birth_date !== undefined) data.birthDate = body.birth_date ? new Date(body.birth_date) : null;
  if (body.phone_number !== undefined) data.phoneNumber = body.phone_number;
  if (body.address !== undefined) data.address = body.address;
  if (body.sex !== undefined) data.sex = body.sex;
  if (body.branch !== undefined) data.branchId = body.branch || null;
  if (body.username !== undefined) data.username = body.username;
  if (body.email !== undefined) data.email = body.email ?? "";
  if (body.passport_series !== undefined) data.passportSeries = body.passport_series ?? "";
  if (body.passport_number !== undefined) data.passportNumber = body.passport_number ?? "";
  return data;
}

/** GET /api/user/staff/crud/get_list/ — staff = non-admin, non-patient, not deleted */
export const listStaff = asyncHandler(async (req: Request, res: Response) => {
  const staff = await prisma.user.findMany({
    where: {
      deleted: false,
      isStaff: true,
      NOT: { userJobs: { some: { job: { name: { in: ["admin", "patient"] } } } } },
    },
    include: staffInclude,
    orderBy: { name: "asc" },
  });
  res.json(paginate(req, staff.map(toStaff)));
});

/** GET /api/user/staff/crud/get_deleted_list/ */
export const listDeletedStaff = asyncHandler(async (req: Request, res: Response) => {
  const staff = await prisma.user.findMany({ where: { deleted: true }, include: staffInclude });
  res.json(paginate(req, staff.map(toStaff)));
});

/** GET /api/user/staff/crud/get_detail/:id */
export const retrieveStaff = asyncHandler(async (req: Request, res: Response) => {
  const staff = await prisma.user.findUnique({ where: { id: Number(req.params.id) }, include: staffInclude });
  if (!staff) return res.status(404).json({ detail: "Not found." });
  res.json(toStaff(staff));
});

/** POST /api/user/staff/crud/create/ — create one staff user + assign roles */
export const createStaff = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body ?? {};
  const jobs: { id: number }[] = body.jobs ?? [];

  const existing = await prisma.user.findUnique({ where: { username: body.username } });
  if (existing) return res.status(400).json({ username: ["Ushbu username allaqachon ishlatilgan."] });

  const password = await hashPassword("12345678");
  const user = await prisma.user.create({
    data: {
      ...(mapStaffBody(body) as Prisma.UserUncheckedCreateInput),
      username: body.username,
      password,
      isStaff: true,
      userJobs: { create: jobs.map((j) => ({ jobId: Number(j.id) })) },
    },
    include: staffInclude,
  });
  res.status(201).json(toStaff(user));
});

/** PATCH/PUT /api/user/staff/crud/update/:id */
export const updateStaff = asyncHandler(async (req: Request, res: Response) => {
  const user = await prisma.user.update({
    where: { id: Number(req.params.id) },
    data: mapStaffBody(req.body),
    include: staffInclude,
  });
  res.json(toStaff(user));
});

/** PATCH/PUT /api/user/staff/crud/update_password/:id */
export const updateStaffPassword = asyncHandler(async (req: Request, res: Response) => {
  const password = await hashPassword(req.body?.password ?? "12345678");
  await prisma.user.update({ where: { id: Number(req.params.id) }, data: { password } });
  res.json({ message: "Password updated successfully." });
});

/** DELETE /api/user/staff/crud/delete/:id — soft delete */
export const deleteStaff = asyncHandler(async (req: Request, res: Response) => {
  await prisma.user.update({ where: { id: Number(req.params.id) }, data: { deleted: true } });
  res.status(204).send();
});
