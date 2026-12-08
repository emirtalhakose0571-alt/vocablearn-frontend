/**
 * Modül kayıt defteri (tek doğruluk kaynağı).
 *
 * Bir özelliği eklemek / çıkarmak için:
 *   1. Kodu `src/features/<modül>/` altına koy (ya da klasörü sil).
 *   2. Sayfalarını `src/app/<rota>/` altına koy (ya da sil).
 *   3. Aşağıdaki listeye bir satır ekle / satırı sil, veya `enabled: false` yap.
 * Menü bu listeden otomatik üretilir; başka hiçbir yere dokunmak gerekmez.
 *
 * Aşamalar (proje isterleri):
 *   1 = Temel soru ve alıştırma motoru
 *   2 = Hata analizi ve zayıflık skorlama
 *   3 = Algoritmik soru seçimi ve dinamik türetme
 */
export type Stage = 1 | 2 | 3;

export interface AppModule {
  id: string;
  label: string;
  path: string;
  stage: Stage;
  enabled: boolean;
  requiresAuth: boolean;
}

export const APP_MODULES: AppModule[] = [
  { id: "passages", label: "Parçalar", path: "/passages", stage: 1, enabled: true, requiresAuth: true },
  { id: "conjunctions", label: "Bağlaçlar", path: "/conjunctions", stage: 1, enabled: true, requiresAuth: true },
  { id: "modals", label: "Modals", path: "/modals", stage: 1, enabled: true, requiresAuth: true },
  { id: "quizzes", label: "Çıkmış Sorular", path: "/quizzes", stage: 1, enabled: true, requiresAuth: true },
  { id: "topics", label: "Konu Ağacı", path: "/topics", stage: 1, enabled: true, requiresAuth: true },
  { id: "resources", label: "Kaynaklar", path: "/resources", stage: 1, enabled: true, requiresAuth: true },
  { id: "analysis", label: "Panel", path: "/dashboard", stage: 2, enabled: true, requiresAuth: true },
  { id: "adaptive", label: "Kişisel Çalışma", path: "/practice", stage: 3, enabled: true, requiresAuth: true },
];

export function enabledModules(isLoggedIn: boolean): AppModule[] {
  return APP_MODULES.filter((m) => m.enabled && (isLoggedIn || !m.requiresAuth));
}
