import { ClientGate } from "@/components/Providers";
import { TodayView } from "./TodayView";

export default function TodayPage() {
  return (
    <ClientGate>
      <TodayView />
    </ClientGate>
  );
}
