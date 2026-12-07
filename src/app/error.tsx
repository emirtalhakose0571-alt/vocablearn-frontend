"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="container mx-auto py-24 text-center">
      <h1 className="text-2xl font-bold text-headingColor">Bir şeyler ters gitti.</h1>
      <button type="button" onClick={reset} className="mt-6 rounded-full bg-primaryColor px-6 py-2 font-semibold text-white">
        Tekrar dene
      </button>
    </section>
  );
}
