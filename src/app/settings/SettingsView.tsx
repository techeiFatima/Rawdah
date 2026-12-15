"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Info, Trash2, Upload } from "lucide-react";
import { GardenSettings } from "@/components/GardenSettings";
import { Button, PageHeader, Segmented } from "@/components/ui";
import { exportData, useRawdah, type MotionPref, type TranslationPref } from "@/lib/store";
import { useT, useToday } from "@/lib/hooks";
import { LANGS } from "@/lib/i18n";
import { downloadFile } from "@/lib/download";
import type { Lang } from "@/content/types";

export function SettingsView() {
  const { t } = useT();
  const router = useRouter();
  const today = useToday();
  const prefs = useRawdah((s) => s.prefs);
  const setPrefs = useRawdah((s) => s.setPrefs);
  const importData = useRawdah((s) => s.importData);
  const resetAll = useRawdah((s) => s.resetAll);
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const onImport = async (f: File) => {
    try {
      const ok = importData(JSON.parse(await f.text()));
      setMessage({ ok, text: ok ? t("importDone") : t("importError") });
    } catch {
      setMessage({ ok: false, text: t("importError") });
    }
  };

  return (
    <div>
      <PageHeader title={t("settingsTitle")} />
      <div className="mx-auto max-w-3xl space-y-8 px-5 pb-10">
        <Card title={t("language")}>
          <Segmented<Lang> label={t("language")} value={prefs.language} onChange={(language) => setPrefs({ language })} options={LANGS.map((l) => ({ value: l.key, label: l.label }))} />
          <Segmented<TranslationPref>
            label={t("translation")}
            value={prefs.translation}
            onChange={(translation) => setPrefs({ translation })}
            options={[
              { value: "en", label: t("translationEn") },
              { value: "fa", label: t("translationFa") },
              { value: "both", label: t("translationBoth") },
              { value: "none", label: t("translationNone") },
            ]}
          />
          <Segmented<MotionPref>
            label={t("motion")}
            value={prefs.motion}
            onChange={(motion) => setPrefs({ motion })}
            options={[
              { value: "system", label: t("motionSystem") },
              { value: "reduce", label: t("motionReduce") },
              { value: "full", label: t("motionFull") },
            ]}
          />
        </Card>

        <Card title={t("gardenSettings")}>
          <GardenSettings />
        </Card>

        <Card title={t("data")}>
          <p className="text-sm text-ink-soft">{t("dataNote")}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => downloadFile(`rawdah-backup-${today}.json`, JSON.stringify(exportData(), null, 2))}>
              <Download className="h-4 w-4" aria-hidden /> {t("exportAll")}
            </Button>
            <Button variant="secondary" onClick={() => file.current?.click()}>
              <Upload className="h-4 w-4" aria-hidden /> {t("importAll")}
            </Button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              className="hidden"
              aria-hidden
              tabIndex={-1}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onImport(f);
                e.target.value = "";
              }}
            />
          </div>
          {message && (
            <p role="status" className={`text-sm ${message.ok ? "text-olive-700" : "text-terracotta-700"}`}>
              {message.text}
            </p>
          )}
          <div className="border-t border-gold-300/50 pt-4">
            {confirmReset ? (
              <div className="space-y-3" role="alert">
                <p className="text-sm text-terracotta-700">{t("resetConfirm")}</p>
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                    {t("journalCancel")}
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      resetAll();
                      router.replace("/welcome");
                    }}
                  >
                    {t("resetAll")}
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="ghost" className="text-terracotta-700" onClick={() => setConfirmReset(true)}>
                <Trash2 className="h-4 w-4" aria-hidden /> {t("resetAll")}
              </Button>
            )}
          </div>
        </Card>

        <Link href="/about" className="flex items-center gap-2 font-semibold text-olive-700 underline decoration-gold-300 underline-offset-4">
          <Info className="h-4 w-4" aria-hidden /> {t("aboutLink")}
        </Link>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="parchment space-y-5 rounded-[1.75rem] p-5 sm:p-6">
      <h2 className="font-display text-2xl font-semibold text-olive-900">{title}</h2>
      {children}
    </section>
  );
}
