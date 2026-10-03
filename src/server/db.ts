import { PrismaClient } from "@prisma/client";
const globalDb = globalThis as unknown as { jatahinDb?: PrismaClient };
export const db = globalDb.jatahinDb ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalDb.jatahinDb = db;
