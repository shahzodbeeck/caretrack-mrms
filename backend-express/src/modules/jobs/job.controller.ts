import { Request, Response } from "express";
import { prisma } from "../../config/prisma";
import { asyncHandler } from "../../middleware/error";
import { paginate } from "../../utils/helpers";

const PROTECTED_JOBS = ["admin", "doctor", "patient", "reception"];

function toJob(job: { id: number; name: string; hasClient: boolean }) {
  return {
    id: job.id,
    name: job.name,
    has_client: job.hasClient,
    can_delete: !PROTECTED_JOBS.includes(job.name),
  };
}

/** GET /api/job_info/job_get/job_list/ */
export const listJobs = asyncHandler(async (req: Request, res: Response) => {
  const jobs = await prisma.job.findMany({ orderBy: { id: "asc" } });
  res.json(paginate(req, jobs.map(toJob)));
});

/** GET /api/job_info/job_get/:id */
export const retrieveJob = asyncHandler(async (req: Request, res: Response) => {
  const job = await prisma.job.findUnique({ where: { id: Number(req.params.id) } });
  if (!job) return res.status(404).json({ detail: "Not found." });
  res.json(toJob(job));
});

/** GET /api/job_info/job_get/doctor_list/ — users whose role can hold clients */
export const listDoctorUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    where: { userJobs: { some: { job: { hasClient: true } } }, deleted: false },
    include: { userJobs: { include: { job: true } } },
    orderBy: { name: "asc" },
  });
  res.json(
    users.map((u) => ({
      id: u.id,
      name: u.name,
      surname: u.surname,
      username: u.username,
      jobs: u.userJobs.map((uj) => ({ id: uj.job.id, name: uj.job.name })),
    }))
  );
});

/** GET /api/job_info/job_get/doctor_clients/ — appointments (out of MRMS-core scope) */
export const listDoctorClients = asyncHandler(async (_req: Request, res: Response) => {
  res.json([]);
});

/** POST /api/job_info/job_crud/create/ */
export const createJob = asyncHandler(async (req: Request, res: Response) => {
  const { name, has_client } = req.body ?? {};
  const job = await prisma.job.create({ data: { name, hasClient: !!has_client } });
  res.status(201).json(toJob(job));
});

/** PATCH/PUT /api/job_info/job_crud/update/:id */
export const updateJob = asyncHandler(async (req: Request, res: Response) => {
  const data: any = {};
  if (req.body.name !== undefined) data.name = req.body.name;
  if (req.body.has_client !== undefined) data.hasClient = req.body.has_client;
  const job = await prisma.job.update({ where: { id: Number(req.params.id) }, data });
  res.json(toJob(job));
});

/** DELETE /api/job_info/job_crud/delete/:id */
export const deleteJob = asyncHandler(async (req: Request, res: Response) => {
  await prisma.job.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
});
