import Link from "next/link";

const PRODUCT_LINKS = [
  { name: "Ana Sayfa", path: "/" },
  { name: "Okuma Parçaları", path: "/passages" },
  { name: "İlerleme Panelim", path: "/dashboard" },
];

const ACCOUNT_LINKS = [
  { name: "Giriş Yap", path: "/login" },
  { name: "Kayıt Ol", path: "/register" },
];

const Footer = () => {
  return (
    <footer className="bg-darkblack">
      <div className="container py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3">
          <div>
            <span className="text-xl font-bold text-whiteColor">VocabLearn</span>
            <p className="mt-3 max-w-xs text-sm text-darkgray">
              YÖK DİL ve YDS için bağlam içinde kelime öğrenme, okuma parçaları ve kelime oyunları.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-whiteColor">Ürün</h4>
            <ul className="space-y-2">
              {PRODUCT_LINKS.map((link) => (
                <li key={link.path}>
                  <Link href={link.path} className="text-sm text-darkgray hover:text-primaryColor">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-whiteColor">Hesap</h4>
            <ul className="space-y-2">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.path}>
                  <Link href={link.path} className="text-sm text-darkgray hover:text-primaryColor">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-darkcolor pt-6">
          <p className="text-sm text-darkgray">
            Copyright © <span className="text-primaryColor">2026</span> VocabLearn. Tüm hakları saklıdır.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
