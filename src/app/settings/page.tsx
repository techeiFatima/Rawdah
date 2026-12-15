import { ClientGate } from "@/components/Providers";
import { SettingsView } from "./SettingsView";

export default function Page() {
  return (
    <ClientGate>
      <SettingsView />
    </ClientGate>
  );
}
