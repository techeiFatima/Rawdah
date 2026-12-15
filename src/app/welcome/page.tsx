import { ClientGate } from "@/components/Providers";
import { Welcome } from "./Welcome";

export default function WelcomePage() {
  return (
    <ClientGate allowGuest>
      <Welcome />
    </ClientGate>
  );
}
