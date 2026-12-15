import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LESSONS, LESSONS_BY_ID } from "@/content/lessons";
import { ClientGate, Loading } from "@/components/Providers";
import { LessonPage } from "./LessonPage";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ id: l.id }));
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Loading />}>
      <Lesson params={params} />
    </Suspense>
  );
}

async function Lesson({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!LESSONS_BY_ID[id]) notFound();
  return (
    <ClientGate>
      <LessonPage id={id} />
    </ClientGate>
  );
}
