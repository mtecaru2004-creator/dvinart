# DVINART – versiunea mare (frontend + API + Admin + Blog + AI)
Structură recomandată:
- Frontend: /public (dvinart.com)
- API: /server (api.dvinart.com)
- DB: PostgreSQL

## Funcții incluse
- Conturi clienți (register/login/verify email/reset password) + roluri (customer/admin)
- Admin dashboard: produse, imagini, comenzi, blog
- Upload imagini produse (server-side)
- Blog (CRUD) + listare publică
- Plăți Stripe Checkout (multi-country), monedă fixă RON (poți extinde)
- AI preview/generator: din catalog (edit) + din upload (edit) + generator “de la zero”
- Cookie banner + policy + i18n RO/EN (RO default, detect EN)
- SEO basic: robots.txt, sitemap.xml (generat din produse+blog)

## Ce trebuie completat de tine
- Chei: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, OPENAI_API_KEY
- SMTP pentru email (sau serviciu gen SendGrid)
- Cargus + SmartBill: modulele sunt pregătite, dar necesită credențiale

## Pornire local
1) DB: creează baza și rulează schema.sql
2) Server:
   cd server
   npm install
   cp .env.example .env  (completezi)
   npm run dev
3) Frontend: rulează prin același server (serve static) sau pune /public pe un hosting static.

## Deploy
- public -> dvinart.com
- server -> api.dvinart.com
- setezi CORS în .env (FRONTEND_ORIGIN)

## Admin configurator (DB)
- /api/admin/categories
- /api/admin/techniques
- /api/admin/techniques/:id/steps
- /api/admin/steps/:id/options
- Status workflow comenzi: CREATED → PAID → IN_PRODUCTION → SHIPPED → COMPLETED (CANCELED)
- Email automat la schimbare status (client + ADMIN_NOTIFY_EMAIL)

## Admin
Creezi admin:
- cd server
- node scripts/create-admin.js admin@dvinart.com ParolaPuternica123

Upload imagini produse: /api/uploads -> returnează publicUrl (/uploads/...) servit de API.


## Review-uri
- API public: GET /api/reviews?product=<nume>
- API client: POST /api/reviews (login necesar)
- Admin: /api/admin/reviews + /admin/reviews.html
