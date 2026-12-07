import Link from "next/link";
import PageWrapper from "@/core/layout/PageWrapper";

export default function NotFound() {
  return (
    <PageWrapper>
      <section className="container mx-auto py-24 text-center">
        <h1 className="text-4xl font-bold text-headingColor">404</h1>
        <p className="mt-4 text-contentColor">Aradığın sayfa bulunamadı.</p>
        <Link href="/" className="mt-8 inline-block rounded-full bg-primaryColor px-6 py-2 font-semibold text-white">
          Ana sayfaya dön
        </Link>
      </section>
    </PageWrapper>
  );
}
