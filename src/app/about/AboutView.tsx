"use client";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { LESSONS } from "@/content/lessons";
import { useRawdah } from "@/lib/store";
import { useT } from "@/lib/hooks";
import type { TKey } from "@/lib/i18n";

export function AboutView() {
  const { t } = useT();
  const onboarded = useRawdah((s) => s.onboarded);
  const reviewed = LESSONS.filter((l) => l.review.status === "reviewed").length;
  const section = (title: TKey, body: TKey) => (
    <section>
      <h2 className="font-display text-2xl font-semibold text-olive-900">{t(title)}</h2>
      <p className="mt-2 leading-relaxed text-ink">{t(body)}</p>
    </section>
  );
  return (
    <div>
      <PageHeader title={t("aboutTitle")} subtitle={t("tagline")} />
      <div className="mx-auto max-w-3xl space-y-8 px-5 pb-12">
        <p className="text-lg leading-relaxed text-ink">{t("aboutBody")}</p>
        {section("aboutQuranOnly", "aboutQuranOnlyBody")}
        {section("aboutExplanations", "aboutExplanationsBody")}
        <p className="-mt-4 text-sm font-semibold text-terracotta-700">
          {reviewed === 0 ? t("aboutReviewStatus") : `${reviewed} / ${LESSONS.length}`}
        </p>
        {section("aboutSymbols", "aboutSymbolsBody")}

        <section>
          <h2 className="font-display text-2xl font-semibold text-olive-900">{t("aboutSources")}</h2>
          <ul className="mt-3 space-y-2 text-ink">
            <li>
              {t("aboutSrcQuran")}{" "}
              <a href="https://tanzil.net" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-semibold text-olive-700 underline">
                tanzil.net <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            </li>
            <li>{t("aboutSrcEn")}</li>
            <li>{t("aboutSrcFa")}</li>
            <li>
              {t("aboutSrcMeta")}{" "}
              <a href="https://quran.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-semibold text-olive-700 underline">
                quran.com <ExternalLink className="h-3 w-3" aria-hidden />
              </a>
            </li>
            <li className="text-sm text-terracotta-700">{t("aboutSrcLicence")}</li>
          </ul>
        </section>

        {section("aboutPrivacy", "aboutPrivacyBody")}
        <section>
          <h2 className="font-display text-2xl font-semibold text-olive-900">{t("aboutStorageTitle")}</h2>
          <ul className="mt-2 list-disc space-y-1 ps-6 text-ink">
            <li>{t("aboutStorage1")}</li>
            <li>{t("aboutStorage2")}</li>
            <li>{t("aboutStorage3")}</li>
            <li>{t("aboutStorage4")}</li>
          </ul>
        </section>

        <Link
          href={onboarded ? "/garden" : "/welcome"}
          className="inline-flex rounded-full bg-olive-700 px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-olive-800"
        >
          {onboarded ? t("navGarden") : t("begin")}
        </Link>
      </div>
    </div>
  );
}
