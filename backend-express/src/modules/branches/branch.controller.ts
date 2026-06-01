import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { asyncHandler } from "../../middleware/error";

function toBranch(b: {
  id: number;
  name: string;
  locationId: number | null;
  starts: string;
  ends: string;
  phoneNumber: string;
  ipAddress: string;
  main: boolean;
}) {
  return {
    id: b.id,
    name: b.name,
    location: b.locationId,
    starts: b.starts,
    ends: b.ends,
    phone_number: b.phoneNumber,
    ip_address: b.ipAddress,
    main: b.main,
  };
}

/** GET /api/branch_info/branch_get/?location= */
export const listBranches = asyncHandler(async (req: Request, res: Response) => {
  const where: Prisma.BranchWhereInput = {};
  if (req.query.location) where.locationId = Number(req.query.location);
  const branches = await prisma.branch.findMany({ where, orderBy: { id: "asc" } });
  res.json(branches.map(toBranch));
});

/** POST /api/branch_info/branch/ */
export const createBranch = asyncHandler(async (req: Request, res: Response) => {
  const b = req.body ?? {};
  const branch = await prisma.branch.create({
    data: {
      name: b.name,
      locationId: b.location || null,
      starts: b.starts ?? "08:00",
      ends: b.ends ?? "20:00",
      phoneNumber: b.phone_number ?? "",
      ipAddress: b.ip_address ?? "0.0.0.0",
      main: !!b.main,
    },
  });
  res.status(201).json(toBranch(branch));
});

/** GET /api/branch_info/location/get/ */
export const listLocations = asyncHandler(async (_req: Request, res: Response) => {
  const locations = await prisma.location.findMany({ orderBy: { id: "asc" } });
  res.json(locations.map((l) => ({ id: l.id, name: l.name })));
});

/** POST /api/branch_info/location/ */
export const createLocation = asyncHandler(async (req: Request, res: Response) => {
  const location = await prisma.location.create({ data: { name: req.body?.name } });
  res.status(201).json({ id: location.id, name: location.name });
});
