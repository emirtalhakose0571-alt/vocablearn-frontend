import { Hind, Inter } from "next/font/google";
import "@/assets/css/icofont.min.css";
import "@/assets/css/popup.css";
import "@/assets/css/video-modal.css";
import "aos/dist/aos.css";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-cards";
import "./globals.css";
import FixedShadow from "@/components/shared/others/FixedShadow";
import PreloaderPrimary from "@/components/shared/others/PreloaderPrimary";
import ChatWidget from "@/components/shared/others/ChatWidget";
import Providers from "./providers";

export const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});
export const hind = Hind({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-hind",
});

export const metadata = {
  title: "VocabLearn | YÖK DİL & YDS Kelime Öğrenme",
  description: "YÖK DİL ve YDS için bağlam içinde kelime öğrenme, okuma parçaları ve kelime oyunları.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${hind.variable}`}>
      <body
        className={`relative leading-[1.8] bg-bodyBg dark:bg-bodyBg-dark z-0  ${inter.className}`}
      >
        <Providers>
          <PreloaderPrimary />
          {children}
          <ChatWidget />

          {/* theme fixed shadow */}
          <div>
            <FixedShadow />
            <FixedShadow align={"right"} />
          </div>
        </Providers>
      </body>
    </html>
  );
}
