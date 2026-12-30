import { AppearanceSettings } from "@/features/appearance/appearance-settings";
import { SettingsSubpage } from "@/features/settings/settings-list";
export default function AppearancePage() {
  return (
    <SettingsSubpage title="Tampilan" description="Buat Jatahin sesuai seleramu. Perubahan langsung terlihat dan tersimpan di perangkat ini.">
      <AppearanceSettings />
    </SettingsSubpage>
  );
}
