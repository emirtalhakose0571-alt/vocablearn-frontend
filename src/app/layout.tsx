import type { ReactNode } from "react";
import "./globals.css";
import Providers from "./providers";

// Fonts come from the system stack defined in globals.css (--font-inter / --font-hind):
// no build-time download from Google Fonts, so `npm run build` works offline and inside Docker.

export const metadata = {
  title: "VocabLearn | YÖK DİL & YDS Kelime Öğrenme",
  description: "YÖK DİL ve YDS için bağlam içinde kelime öğrenme, okuma parçaları ve kelime alıştırmaları.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body className="relative z-0 bg-bodyBg font-[family-name:var(--font-inter)] leading-[1.8]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
