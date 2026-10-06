import { db } from "../db";
export function userTemplates(userId: string) {
  return db.planTemplate.findMany({
    where: { userId, archivedAt: null },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }, { id: "asc" }],
  });
}
