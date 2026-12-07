import type { ReactNode } from "react";
import { Hind, Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});
const hind = Hind({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-hind",
});

export const metadata = {
  title: "VocabLearn | YÖK DİL & YDS Kelime Öğrenme",
  description: "YÖK DİL ve YDS için bağlam içinde kelime öğrenme, okuma parçaları ve kelime oyunları.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={hind.variable}>
      <body className={`relative z-0 bg-bodyBg leading-[1.8] ${inter.className}`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
