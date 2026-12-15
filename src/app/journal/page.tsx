import { ClientGate } from "@/components/Providers";
import { JournalView } from "./JournalView";

export default function Page() {
  return (
    <ClientGate>
      <JournalView />
    </ClientGate>
  );
}
