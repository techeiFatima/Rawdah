import { ClientGate } from "@/components/Providers";
import { LibraryView } from "./LibraryView";

export default function Page() {
  return (
    <ClientGate>
      <LibraryView />
    </ClientGate>
  );
}
