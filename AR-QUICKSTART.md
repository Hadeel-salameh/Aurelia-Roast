# دليل التشغيل السريع — AURELIA ROAST

## ١) المتطلبات

| البرنامج | الإصدار | ملاحظة |
| --- | --- | --- |
| **Node.js** | 20.9 أو أحدث | من [nodejs.org](https://nodejs.org) — اختر LTS |
| **Docker Desktop** | أي إصدار | لتشغيل قاعدة بيانات Postgres محليًا (أسهل طريقة) |
| أو **PostgreSQL** | 15+ | مثبّت على جهازك مباشرة |

للتأكد من التثبيت:

```bash
node -v      # يجب أن يظهر v20.x أو أعلى
npm -v
```

---

## ٢) فك الضغط وتثبيت الحزم

```bash
unzip aurelia-roast.zip
cd aurelia-roast
npm install
```

---

## ٣) تشغيل قاعدة البيانات

### الطريقة أ — Docker (موصى بها)

```bash
docker run --name aurelia-pg \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=aurelia \
  -p 5432:5432 -d postgres:17
```

### الطريقة ب — Postgres مثبّت عندك

أنشئ قاعدة بيانات اسمها `aurelia`:

```bash
createdb aurelia
```

### الطريقة ج — Neon (سحابي، نفس بيئة الإنتاج)

1. أنشئ مشروعًا على [console.neon.tech](https://console.neon.tech)
2. انسخ Connection String (الذي يحتوي `-pooler`)
3. استخدمه في الخطوة الرابعة بدل الرابط المحلي

---

## ٤) ملف الإعدادات

```bash
cp .env.example .env.local
```

ثم افتح `.env.local` وتأكد من سطر `DATABASE_URL`:

```env
# مع Docker أو Postgres محلي:
DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/aurelia"

# أو مع Neon:
# DATABASE_URL="postgresql://USER:PASSWORD@ep-xxxx-pooler.aws.neon.tech/aurelia?sslmode=require"
```

---

## ٥) بناء الجداول وإدخال البيانات

```bash
npm run db:push      # ينشئ الجداول السبعة
npm run db:seed      # يضيف ١٥ صنفًا + ٦ أنواع بن + ٣ فروع
```

يجب أن ترى:

```
✅  Seeded 15 menu items, 6 bean lots, 3 locations.
```

---

## ٦) التشغيل

```bash
npm run dev
```

افتح المتصفح على: **http://localhost:3000**

للتأكد أن كل شيء سليم:

```bash
curl -s localhost:3000/api/health
# {"ok":true,"data":{"status":"healthy","database":"connected",...}}
```

---

## أوامر مفيدة

| الأمر | الوظيفة |
| --- | --- |
| `npm run dev` | تشغيل وضع التطوير (hot reload) |
| `npm run build` | بناء نسخة الإنتاج |
| `npm run start` | تشغيل نسخة الإنتاج (بعد build) |
| `npm run db:seed` | إعادة إدخال البيانات ⚠️ يمسح الطلبات والحجوزات |
| `npm run db:push` | مزامنة أي تعديل على `src/db/schema.ts` |
| `npm run typecheck` | فحص أنواع TypeScript |

---

## حل المشاكل الشائعة

| المشكلة | السبب والحل |
| --- | --- |
| `DATABASE_URL is not set` | لم تنشئ `.env.local` أو فيه خطأ إملائي — انسخه من `.env.example` |
| `ECONNREFUSED 127.0.0.1:5432` | قاعدة البيانات غير مشغّلة. شغّل Docker: `docker start aurelia-pg` |
| `database "aurelia" does not exist` | نفّذ `createdb aurelia` أو أعد أوامر Docker بالاسم الصحيح |
| `permission denied for schema public` | المستخدم لا يملك صلاحيات — استخدم مستخدم `postgres` الأساسي |
| المنفذ 3000 مشغول | `npm run dev -- -p 3001` |
| الصفحة تفتح لكن بلا بيانات | `npm run db:seed` |

---

## النشر على Vercel

الخطوات الكاملة في `docs/DEPLOYMENT.md`، وباختصار:

```bash
npm i -g vercel
vercel link
vercel env add DATABASE_URL production    # رابط Neon المجمّع (pooler)
vercel --prod
```

ولا تنسَ تنفيذ `npm run db:migrate` و`npm run db:seed` على قاعدة Neon أولًا.

---

## تنزيل المشروع من مساحة العمل

في المتصفح، اضغط على ملف `aurelia-roast.zip` في قائمة ملفات مساحة العمل لتنزيله.
