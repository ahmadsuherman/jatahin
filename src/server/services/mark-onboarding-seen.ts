import { InputError } from "../../lib/action-result";
import { userTransaction } from "../transaction";

export async function markOnboardingSeen(userId: string) {
  await userTransaction(userId, async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { onboardingSeenAt: true },
    });
    if (!user) throw new InputError("Akun tidak ditemukan.");
    if (!user.onboardingSeenAt) {
      await tx.user.update({
        where: { id: userId },
        data: { onboardingSeenAt: new Date() },
      });
      return true;
    }
    return false;
  }, (changed) => changed ? ({eventType:"onboarding_seen",entityType:"user",entityId:userId,idempotencyKey:"onboarding:"+userId}) : undefined);
}
