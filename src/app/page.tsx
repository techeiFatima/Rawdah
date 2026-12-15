"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useRawdah } from "@/lib/store";
import { useHydrated } from "@/lib/hooks";
import { Loading } from "@/components/Providers";

export default function Home() {
  const router = useRouter();
  const hydrated = useHydrated();
  const onboarded = useRawdah((s) => s.onboarded);
  useEffect(() => {
    if (hydrated) router.replace(onboarded ? "/garden" : "/welcome");
  }, [hydrated, onboarded, router]);
  return <Loading />;
}
