import { ClientGate } from "@/components/Providers";
import { AboutView } from "./AboutView";

export default function AboutPage() {
  return (
    <ClientGate allowGuest>
      <AboutView />
    </ClientGate>
  );
}
