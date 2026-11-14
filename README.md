# VocabLearn — Frontend

YDS/YÖKDİL odaklı İngilizce öğrenme platformunun Next.js (React + TypeScript)
arayüzü. Okuma parçaları, bağlaç/modal konu anlatımları, quiz/alıştırma
oyunları, ilerleme paneli ve yapay zekâ sohbet asistanı.

İlgili backend: [vocablearn-backend](https://github.com/palavaryunusemre/vocablearn-backend)
(Docker Compose ile tüm proje için kurulum talimatları orada.)

## Teknoloji Yığını

- Next.js 14 + React 18 + TypeScript
- TanStack React Query
- Tailwind CSS, Radix UI, Chart.js

## Lokal Çalıştırma

```bash
npm install
npm run dev   # http://localhost:3000
```

`NEXT_PUBLIC_API_URL` ortam değişkeni backend adresini belirler (varsayılan:
`http://localhost:8080`, bkz. `.env.local`).

## Docker ile Çalıştırma

Bu repo tek başına değil, [vocablearn-backend](https://github.com/palavaryunusemre/vocablearn-backend)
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
