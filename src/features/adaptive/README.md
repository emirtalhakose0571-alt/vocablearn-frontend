# adaptive (Aşama 3) — Kişisel Çalışma

Sayfa: `/practice` (`src/app/practice/page.tsx`). Backend: `com.vocablearn.adaptive`, API `/api/adaptive`.

- `components/StudySession.tsx`: giriş (bugünkü tekrarlar, odak konular) → tek tek soru + anında geri bildirim → özet.
  Yarım kalan oturum sayfa yenilense de `sessionStorage` ile devam eder.
- `ChoiceItem` (çoktan seçmeli, boşluk doldurma, çıkmış soru), `MatchItem` (eşleştirme), `FeedbackCard`.
- Sorular sunucuda üretilir ve cevap anahtarı sunucuda saklanır; istemci yalnızca seçtiği seçeneğin kimliğini gönderir.

Modülü kapatmak için: `core/modules.ts` satırını silin/`enabled: false` yapın ve backend'de
`app.modules.adaptive.enabled=false`.
