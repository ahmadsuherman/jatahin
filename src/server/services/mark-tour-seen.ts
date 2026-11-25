import { InputError } from "../../lib/action-result";
import { withSeenTour, type PageTourId } from "../../features/onboarding/tutorial-steps";
import { userTransaction } from "../transaction";

export async function markTourSeen(userId: string, tour: PageTourId) {
  await userTransaction(userId, async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId }, select: { toursSeen: true } });
    if (!user) throw new InputError("Akun tidak ditemukan.");
    const next = withSeenTour(user.toursSeen, tour);
    if (next !== user.toursSeen) await tx.user.update({ where: { id: userId }, data: { toursSeen: next } });
  });
}
