import { requireUser } from "@/server/require-user";
import { ApiTokenSettings } from "@/features/api-access/api-token-settings";
import { SettingsSubpage } from "@/features/settings/settings-list";
export default async function ApiAccessSettings() {
  const user = await requireUser();
  return (
    <SettingsSubpage title="Akses API" description="Token khusus untuk membaca ringkasan jatah dan transaksi dari aplikasi lain. Token tidak bisa mengubah data dan tidak memakai password akunmu.">
      <ApiTokenSettings
        prefix={user.apiTokenHash ? user.apiTokenPrefix : null}
        createdAt={user.apiTokenHash ? user.apiTokenCreatedAt?.toISOString() ?? null : null}
      />
    </SettingsSubpage>
  );
}
