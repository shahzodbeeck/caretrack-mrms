import { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma";
import { asyncHandler } from "../../middleware/error";

async function usernameTaken(username: string, excludeId?: number): Promise<boolean> {
  const where: Prisma.UserWhereInput = { username };
  if (excludeId) where.NOT = { id: excludeId };
  return (await prisma.user.count({ where })) > 0;
}

/** POST /api/user/username-check/ */
export const usernameCheck = asyncHandler(async (req: Request, res: Response) => {
  const { username } = req.body ?? {};
  if (username && (await usernameTaken(username))) {
    return res.json({ message: "Username already exists.", status: true });
  }
  res.json({ message: "Username is available.", status: false });
});

/** POST /api/user/username-check-authorized/ */
export const usernameCheckAuthorized = asyncHandler(async (req: Request, res: Response) => {
  const { username, pk } = req.body ?? {};
  if (!username) return res.json({ message: "Username is required.", status: true });
  if (await usernameTaken(username, pk ? Number(pk) : undefined)) {
    return res.json({ message: "Username already exists.", status: true });
  }
  res.json({ message: "Username is available.", status: false });
});

/** GET /api/user/users/get/check_username/?username=&user_id= */
export const checkUsernameQuery = asyncHandler(async (req: Request, res: Response) => {
  const username = req.query.username as string;
  const userId = req.query.user_id ? Number(req.query.user_id) : undefined;
  if (!username) return res.json({ message: "Username is required.", status: true });
  const taken = await usernameTaken(username, userId);
  res.json({
    message: taken ? "Username already exists." : "Username is available.",
    status: taken,
  });
});

/** PATCH/PUT /api/user/users/crud/update/:id — update generic user fields */
export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body ?? {};
  const data: Prisma.UserUncheckedUpdateInput = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.surname !== undefined) data.surname = body.surname;
  if (body.username !== undefined) data.username = body.username;
  if (body.phone_number !== undefined) data.phoneNumber = body.phone_number;
  if (body.email !== undefined) data.email = body.email;
  if (body.address !== undefined) data.address = body.address;
  const user = await prisma.user.update({ where: { id: Number(req.params.id) }, data });
  res.json({ id: user.id, username: user.username });
});
