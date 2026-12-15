import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ClientGate, Loading } from "@/components/Providers";
import { SurahReader } from "./SurahReader";

export function generateStaticParams() {
  return Array.from({ length: 114 }, (_, i) => ({ n: String(i + 1) }));
}

export default function Page({ params }: { params: Promise<{ n: string }> }) {
  return (
    <Suspense fallback={<Loading />}>
      <Surah params={params} />
    </Suspense>
  );
}

async function Surah({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const num = Number(n);
  if (!Number.isInteger(num) || num < 1 || num > 114 || String(num) !== n) notFound();
  return (
    <ClientGate>
      <SurahReader n={num} />
    </ClientGate>
  );
}
