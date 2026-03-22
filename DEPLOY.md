# Deploy pas cu pas (dvinart.com + api.dvinart.com)

## 0) Ce ai în acest pachet
- Site (frontend): fișierele HTML/CSS/JS din rădăcina arhivei (ex: index.html, sfinti.html, etc.)
- API (backend): folderul **server/** (Node.js)
- Admin:
  - `admin/login.html` (admin UI)
  - `admin/products.html`, `admin/orders.html`, `admin/blog.html`, `admin/config.html`, `admin/fx.html`

## 1) Domeniu + subdomeniu
1) Cumperi domeniul: **dvinart.com**
2) Creezi subdomeniu pentru API: **api.dvinart.com**

## 2) Alege hosting (recomandat)
- Frontend (static): Cloudflare Pages / Netlify / Vercel
- API Node.js: Render / Fly.io / Railway
- DB Postgres: Neon / Supabase / Railway Postgres

## 3) Configurează baza de date (PostgreSQL)
1) Creezi DB (ex: dvinart)
2) În API, tabelul se creează automat la pornire (users/products/orders/blog/techniques etc.)
   - totuși, recomand să rulezi și `schema.sql` dacă există în proiect (opțional).

## 4) Configurează API (server/)
1) Intră în folder:
   - `cd server`
2) Instalează:
   - `npm install`
3) Creezi `.env` din `.env.example` și completezi:
   - `DATABASE_URL=postgres://...`
   - `SITE_URL=https://api.dvinart.com`
   - `FRONTEND_ORIGIN=https://dvinart.com`
   - `COOKIE_DOMAIN=.dvinart.com`
   - `JWT_SECRET=...`
   - Stripe:
     - `STRIPE_SECRET_KEY=...`
     - `STRIPE_WEBHOOK_SECRET=...`
   - OpenAI:
     - `OPENAI_API_KEY=...`
   - SMTP (email):
     - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`
   - OAuth (login Google/Facebook):
     - `OAUTH_GOOGLE_CLIENT_ID`, `OAUTH_GOOGLE_CLIENT_SECRET`
     - `OAUTH_FACEBOOK_APP_ID`, `OAUTH_FACEBOOK_APP_SECRET`
   - Email admin pentru notificări:
     - `ADMIN_NOTIFY_EMAIL=...`

4) Rulezi local:
   - `npm run dev`
   - verifici: `https://api.dvinart.com/health`

## 5) Stripe (plăți)
1) În Stripe Dashboard:
   - adaugi domeniul `dvinart.com`
2) Creezi Webhook endpoint:
   - URL: `https://api.dvinart.com/api/webhooks/stripe`
   - Event: `checkout.session.completed`
3) Copiezi `whsec_...` în `.env` (STRIPE_WEBHOOK_SECRET)

## 6) Login Google / Facebook
### Google
- Creezi OAuth Client (Google Cloud Console)
- Authorized redirect URI:
  - `https://api.dvinart.com/api/auth/oauth/google/callback`

### Facebook
- Creezi Facebook App
- Valid OAuth redirect URI:
  - `https://api.dvinart.com/api/auth/oauth/facebook/callback`

## 7) Admin – creezi cont admin
În server:
- `node scripts/create-admin.js admin@dvinart.com ParolaPuternica123`

Apoi intri:
- `https://dvinart.com/admin/login.html`

## 8) Imagini pentru AI preview (catalog)
API-ul are folder:
- `server/catalog-images/`
Copiază acolo structura imaginilor din site (ex: `images/sfinti/...`) ca AI preview să poată face editări.
(Doar pentru preview AI; site-ul normal folosește imaginile din dvinart.com.)

## 9) Frontend (site)
Urcă toate fișierele din rădăcina proiectului (HTML/CSS/JS + folderele `images/`, `video/`, `audio/`) pe hostingul de frontend.
- Video: `video/background.mp4`
- Muzică: `audio/background.mp3`

## 10) Verificări finale
- Test login/register + confirmare email
- Test login cu Google/Facebook
- Test checkout: creează comandă → Stripe Checkout → webhook → status PAID
- Admin: schimbă status la IN_PRODUCTION / SHIPPED / COMPLETED și verifică email automat

## 11) Cargus + Factură (când ai conturi)
Codul e pregătit pe server, dar necesită credențiale (Cargus API + SmartBill/FGO).
Când ai acces, activăm automat:
- generare AWB după `PAID`
- emitere factură după `PAID`


## 12) Review-uri produse
- Clienții logați pot lăsa review direct pe pagina icoanei (`saint.html` / `configurare.html`)
- Review-ul intră în DB și apare doar după aprobare
- Admin moderare:
  - `https://dvinart.com/admin/reviews.html`
- Cont client:
  - `https://dvinart.com/cont.html` → vezi și `Review-urile mele`

## 13) Ordinea recomandată de lansare
1. Frontend online (`dvinart.com`)
2. API online (`api.dvinart.com`)
3. DB online
4. SMTP (email)
5. Stripe test mode + webhook
6. OAuth Google/Facebook
7. Admin creat
8. AI preview verificat
9. Review-uri testate
10. Stripe live mode
