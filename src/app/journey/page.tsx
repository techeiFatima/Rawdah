import { ClientGate } from "@/components/Providers";
import { JourneyView } from "./JourneyView";

export default function Page() {
  return (
    <ClientGate>
      <JourneyView />
    </ClientGate>
  );
}
