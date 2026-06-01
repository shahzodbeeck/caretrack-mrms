import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { matchesSearch, paginate } from "../../utils/helpers";
import { asyncHandler } from "../../middleware/error";
import { diseaseInclude, toDiseaseDetail, toDiseaseList } from "./disease.serializer";

function mapDiseaseBody(body: any): any {
  const data: any = {};
  if (body.icd_code !== undefined) data.icdCode = body.icd_code;
  if (body.name !== undefined) data.name = body.name;
  if (body.description !== undefined) data.description = body.description ?? "";
  if (body.severity !== undefined) data.severity = body.severity;
  if (body.patient !== undefined) data.patientId = Number(body.patient);
  if (body.doctor !== undefined) data.doctorId = body.doctor ? Number(body.doctor) : null;
  if (body.notes !== undefined) data.notes = body.notes ?? "";
  if (body.is_active !== undefined) data.isActive = body.is_active;
  return data;
}

export const listDiseases = asyncHandler(async (req: Request, res: Response) => {
  const search = (req.query.search as string) ?? "";
  const where: Prisma.DiseaseWhereInput = { isActive: true };
  if (req.query.severity) where.severity = req.query.severity as string;
  if (req.query.patient) where.patientId = Number(req.query.patient);
  if (req.query.doctor) where.doctorId = Number(req.query.doctor);
  if (req.query.is_active !== undefined) where.isActive = req.query.is_active === "true";

  let diseases = await prisma.disease.findMany({
    where,
    include: diseaseInclude,
    orderBy: { diagnosedDate: "desc" },
  });

  if (search) {
    diseases = diseases.filter((d) =>
      matchesSearch(search, [
        d.icdCode,
        d.name,
        d.description,
        d.patient?.name,
        d.patient?.surname,
      ])
    );
  }

  res.json(paginate(req, diseases.map(toDiseaseList)));
});

export const retrieveDisease = asyncHandler(async (req: Request, res: Response) => {
  const disease = await prisma.disease.findUnique({
    where: { id: Number(req.params.id) },
    include: diseaseInclude,
  });
  if (!disease) return res.status(404).json({ detail: "Not found." });
  res.json(toDiseaseDetail(disease));
});

export const createDisease = asyncHandler(async (req: Request, res: Response) => {
  const disease = await prisma.disease.create({
    data: mapDiseaseBody(req.body),
    include: diseaseInclude,
  });
  res.status(201).json(toDiseaseDetail(disease));
});

export const updateDisease = asyncHandler(async (req: Request, res: Response) => {
  const disease = await prisma.disease.update({
    where: { id: Number(req.params.id) },
    data: mapDiseaseBody(req.body),
    include: diseaseInclude,
  });
  res.json(toDiseaseDetail(disease));
});

export const deleteDisease = asyncHandler(async (req: Request, res: Response) => {
  await prisma.disease.update({
    where: { id: Number(req.params.id) },
    data: { isActive: false },
  });
  res.status(204).send();
});
