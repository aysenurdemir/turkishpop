# Türkçe Pop 90'lar — lirik tespit v1.0

Kulağımı gıdıklayan 90'lar Türkçe şarkı sözlerinden basit bir etiket sınıflandırıcı.

Selfie yükle → yüzün hangi dizeyle eşleşiyor gör → indir.

**Ayşel Gürel · Yonca Evcimik · Mirkelam · MFÖ**

---

## Deploy (Vercel)

### 1. GitHub'a yükle
```bash
git init
git add .
git commit -m "lirik tespit v1.0"
gh repo create turkce-pop-90lar --public --push
```

### 2. Vercel'e bağla
- [vercel.com](https://vercel.com) → New Project → GitHub repoyu seç
- Framework: Vite (otomatik algılar)

### 3. API key ekle
Vercel dashboard → Settings → Environment Variables:
```
ANTHROPIC_API_KEY = sk-ant-...
```

### 4. Deploy
Vercel otomatik build eder. Bitti.

---

## Local geliştirme

```bash
npm install
```

`.env.local` oluştur:
```
ANTHROPIC_API_KEY=sk-ant-...
```

```bash
npm run dev
```

---

## Şarkılar

- Tavla — MFÖ
- 8:15 — Yonca Evcimik  
- Abone — Yonca Evcimik
- Sakın Gelme — MFÖ
- Ali Desidero — Mirkelam
- Hadi Bakalım — Ayşel Gürel (söz)
