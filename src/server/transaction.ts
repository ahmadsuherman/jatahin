import { Prisma } from "@prisma/client";
import { db } from "./db";
import {reportActivity,type ActivityMetadata} from "./activity/reporter";
export async function userTransaction<T>(
  userId: string,
  operation: (tx: Prisma.TransactionClient) => Promise<T>,
  activity?: (result: T) => ActivityMetadata | undefined,
): Promise<T> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const result = await db.$transaction(
        async (tx) => {
          await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
          return operation(tx);
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          timeout: 15000,
        },
      );
      const event = activity?.(result);
      if (event) await reportActivity(userId, event);
      return result;
    } catch (error) {
      if (
        !(error instanceof Prisma.PrismaClientKnownRequestError) ||
        error.code !== "P2034" ||
        attempt === 2
      )
        throw error;
    }
  }
  throw new Error("Transaksi belum berhasil.");
}
