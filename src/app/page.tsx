import Link from "next/link";
import PageWrapper from "@/components/shared/wrappers/PageWrapper";

const FEATURES = [
  {
    title: "Anlık Çeviri",
    description: "Okurken kelimenin üzerine gel, Türkçe anlamını gör. Cümleye tıkla, tüm cümlenin çevirisini oku.",
  },
  {
    title: "3 Farklı Oyun",
    description: "Çoktan seçmeli, boşluk doldurma ve eşleştirme oyunlarıyla her parçanın kelimelerini pekiştir.",
  },
  {
    title: "ÖSYM Tarzı Sorular",
    description: "90 okuduğunu anlama sorusu — eş anlamlı sorularında zaten öğrendiğin kelimeler vurgulanır.",
  },
  {
    title: "İlerleme Takibi",
    description: "Hangi kelimeleri öğrendiğini, hangi soruları doğru çözdüğünü panelinden takip et.",
  },
];

const STATS = [
  { value: "30", label: "Okuma Parçası" },
  { value: "936", label: "Kelime" },
  { value: "90", label: "Soru" },
];

export default function Home() {
  return (
    <PageWrapper>
      <section className="bg-gradient-to-b from-primaryColor/5 to-white py-24">
        <div className="container mx-auto max-w-3xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wide text-secondaryColor">
            YÖK DİL · YDS Kelime Hazırlığı
          </span>
          <h1 className="mt-4 text-4xl font-bold text-headingColor sm:text-5xl">
            Kelime Ezberlemenin En Etkili Yolu
          </h1>
          <p className="mt-6 text-lg text-contentColor">
            Orta-zor seviye okuma parçalarıyla kelimeleri bağlam içinde öğren, anında çeviriyle oku, oyunlarla
            pekiştir ve ilerlemeni takip et.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="rounded-full bg-primaryColor px-8 py-3 font-semibold text-white transition-colors hover:bg-primaryColor/90"
            >
              Ücretsiz Kayıt Ol
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-primaryColor px-8 py-3 font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-white"
            >
              Giriş Yap
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-3 gap-6">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-bold text-headingColor">{stat.value}</p>
                <p className="mt-1 text-sm text-contentColor">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto">
          <h2 className="mb-12 text-center text-3xl font-bold text-headingColor">Nasıl Çalışır?</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-bold text-headingColor">{feature.title}</h3>
                <p className="mt-2 text-sm text-contentColor">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primaryColor/5 py-20">
        <div className="container mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-headingColor">Hemen başla</h2>
          <p className="mt-4 text-contentColor">
            Ücretsiz hesap oluştur, ilk parçayı okumaya ve kelimeleri öğrenmeye hemen başla.
          </p>
          <Link
            href="/register"
            className="mt-8 inline-block rounded-full bg-primaryColor px-8 py-3 font-semibold text-white transition-colors hover:bg-primaryColor/90"
          >
            Ücretsiz Kayıt Ol
          </Link>
        </div>
      </section>
    </PageWrapper>
  );
}
