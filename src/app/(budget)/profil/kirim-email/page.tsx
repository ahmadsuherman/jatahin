import { audienceLabel, isEmailGroup } from "@/domain/email-audience";
import { messageTemplate } from "@/domain/message-templates";
import { EmailManager } from "@/features/email/email-manager";
import { SettingsSubpage } from "@/features/settings/settings-list";
import { emailConfig } from "@/lib/email-env";
import { idSchema } from "@/lib/validation";
import { audienceCounts, recentCampaigns } from "@/server/email/campaigns";
import { db } from "@/server/db";
import { requireAdmin } from "@/server/require-admin";

// Pengiriman ke banyak penerima berjalan sampai 20 detik.
export const maxDuration = 60;
const sentAt = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" });

export default async function SendEmail({ searchParams }: { searchParams: Promise<Record<"untuk" | "grup", string | string[] | undefined>> }) {
  const admin = await requireAdmin();
  const { untuk, grup } = await searchParams;
  const id = idSchema.safeParse(untuk).data;
  const [counts, campaigns, person] = await Promise.all([
    audienceCounts(), recentCampaigns(),
    id ? db.user.findFirst({ where: { id, deactivatedAt: null, emailOptOutAt: null }, select: { id: true, name: true, email: true } }) : null,
  ]);
  const group = isEmailGroup(grup) ? grup : "pasif";
  return (
    <SettingsSubpage title="Kirim email" description="Ajak kembali, ingatkan, atau ucapkan selamat lewat email.">
      <EmailManager key={person?.id ?? group} counts={counts} person={person} group={group} ready={emailConfig() !== null} adminName={admin.name}
        items={campaigns.map((item) => ({
          id: item.id, subject: item.subject, recipients: item.recipients, sent: item.sent, waiting: item.waiting,
          mood: messageTemplate(item.template)?.mood ?? "ready", audience: audienceLabel(item.audience), sentAt: `${sentAt.format(item.createdAt)} WIB`,
        }))}
      />
    </SettingsSubpage>
  );
}
