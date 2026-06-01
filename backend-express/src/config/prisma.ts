import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();

// BigInt is not JSON-serializable by default (User.userId is a BigInt).
// Teach JSON.stringify to render BigInt as a Number so res.json() works.
(BigInt.prototype as unknown as { toJSON: () => number }).toJSON = function () {
  return Number(this.toString());
};
