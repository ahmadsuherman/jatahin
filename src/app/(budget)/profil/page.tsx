import { requireUser } from "@/server/require-user";
import { SettingsView } from "@/features/settings/settings-view";
export default async function Settings() {
  const user = await requireUser();
  return <SettingsView user={user} />;
}
