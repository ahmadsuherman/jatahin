import { requireUser } from "@/server/require-user";
import { FeedbackForm } from "@/features/feedback/feedback-form";
import { SupportCard } from "@/features/support/support-card";
import { SettingsSubpage } from "@/features/settings/settings-list";
import { feedbackIsConfigured } from "@/lib/feedback-env";
export default async function FeedbackSettings() {
  await requireUser();
  return (
    <SettingsSubpage title="Kirim masukan">
      <FeedbackForm available={feedbackIsConfigured()} />
      <SupportCard />
    </SettingsSubpage>
  );
}
