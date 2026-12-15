import { ClientGate } from "@/components/Providers";
import { GardenView } from "./GardenView";

export default function GardenPage() {
  return (
    <ClientGate>
      <GardenView />
    </ClientGate>
  );
}
