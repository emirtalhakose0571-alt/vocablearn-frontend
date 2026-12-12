# VocabLearn — Frontend

YDS/YÖKDİL odaklı İngilizce öğrenme platformunun Next.js (React + TypeScript)
arayüzü. Okuma parçaları, bağlaç/modal konu anlatımları, quiz/alıştırma
oyunları ve ilerleme paneli.

İlgili backend: [vocablearn-backend](https://github.com/emirtalhakose0571-alt/vocablearn-backend)
(Docker Compose ile tüm proje için kurulum talimatları orada.)

## Teknoloji Yığını

- Next.js 14 + React 18 + TypeScript
- TanStack React Query
- Tailwind CSS, Radix UI

## Klasör Yapısı

```
src/
├── app/          # Sadece rotalar (ince sayfa dosyaları)
├── core/         # Ortak altyapı: api client, auth, layout (Header), ui, modules.ts
└── features/     # Her özellik kendi api / types / components klasöründe
    ├── passages/      (Aşama 1) okuma parçaları + kelimeler
    ├── conjunctions/  (Aşama 1) bağlaçlar
    ├── modals/        (Aşama 1) modallar
    ├── quizzes/       (Aşama 1) çıkmış soru setleri
    ├── topics/        (Aşama 1) konu ağacı ve notlar
    ├── exercise/      (Aşama 1) ortak oyun/alıştırma motoru
    ├── analysis/      (Aşama 2) ilerleme ve zayıflık analizi
    └── adaptive/      (Aşama 3) kişisel soru seçimi (henüz boş)
```

**Özellik eklemek/çıkarmak:** `features/<ad>/` klasörünü ve `app/<rota>/` sayfalarını ekle/sil,
sonra `src/core/modules.ts` listesine satır ekle/sil (veya `enabled: false`). Menü bu listeden üretilir.

## Lokal Çalıştırma

```bash
npm install
npm run dev   # http://localhost:3000
```

`NEXT_PUBLIC_API_URL` ortam değişkeni backend adresini belirler (varsayılan:
`http://localhost:8080`, bkz. `.env.local`).

## Docker ile Çalıştırma

Bu repo tek başına değil, [vocablearn-backend](https://github.com/emirtalhakose0571-alt/vocablearn-backend)
içindeki `docker-compose.yml` üzerinden, ona **yan yana klonlanmış** bir
klasör olarak çalıştırılır:

```
vocablearn/
├── backend/   ← docker-compose.yml burada
└── frontend/  ← bu repo
```

```bash
cd backend && docker compose up -d --build
```

Detaylar ve sıfırdan kurulum scripti için backend reposunun README'sine bakın.
