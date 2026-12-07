import type { ReactNode } from "react";
import Header from "./Header";

export default function PageWrapper({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-gray-100 py-6 text-center text-sm text-contentColor">
        VocabLearn · YDS &amp; YÖKDİL hazırlık
      </footer>
    </div>
  );
}
