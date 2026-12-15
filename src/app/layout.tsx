import type { Metadata, Viewport } from "next";
import { Amiri, Amiri_Quran, Cormorant_Garamond, Nunito_Sans, Vazirmatn } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});
const nunito = Nunito_Sans({ variable: "--font-nunito", subsets: ["latin"] });
const amiriQuran = Amiri_Quran({ variable: "--font-amiri-quran", subsets: ["arabic"], weight: "400" });
const amiri = Amiri({ variable: "--font-amiri", subsets: ["arabic"], weight: ["400", "700"] });
const vazirmatn = Vazirmatn({ variable: "--font-vazirmatn", subsets: ["arabic", "latin"] });

export const metadata: Metadata = {
  title: "Rawdah — Grow through the Quran",
  description:
    "A living Quranic garden: read a verse each day, understand it in context, practise it, reflect, and watch your garden grow.",
};

export const viewport: Viewport = {
  themeColor: "#f8f2e4",
};

/**
 * Applies the saved language, text direction and motion preference before the
 * first paint, so right-to-left users never see a flash of left-to-right.
 */
const PREFERENCES_SCRIPT = `(function(){try{var d=JSON.parse(localStorage.getItem('rawdah:v1')||'null');var p=d&&d.state&&d.state.prefs||{};var l=p.language||'en';var h=document.documentElement;h.lang=l;h.dir=l==='en'?'ltr':'rtl';var m=p.motion||'system';var r=m==='reduce'||(m==='system'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);h.setAttribute('data-motion',r?'reduce':'full');}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${cormorant.variable} ${nunito.variable} ${amiriQuran.variable} ${amiri.variable} ${vazirmatn.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCES_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
