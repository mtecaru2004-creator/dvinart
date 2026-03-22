import dotenv from "dotenv";dotenv.config();
export const config={PORT:process.env.PORT||3000,SITE_URL:process.env.SITE_URL||"http://localhost:3000",
FRONTEND_ORIGIN:process.env.FRONTEND_ORIGIN||"http://localhost:3000",
DATABASE_URL:process.env.DATABASE_URL,JWT_SECRET:process.env.JWT_SECRET||"dev",
COOKIE_DOMAIN:process.env.COOKIE_DOMAIN||"",
STRIPE_SECRET_KEY:process.env.STRIPE_SECRET_KEY,STRIPE_WEBHOOK_SECRET:process.env.STRIPE_WEBHOOK_SECRET,
OPENAI_API_KEY:process.env.OPENAI_API_KEY,
SMTP_HOST:process.env.SMTP_HOST,SMTP_PORT:process.env.SMTP_PORT,SMTP_USER:process.env.SMTP_USER,SMTP_PASS:process.env.SMTP_PASS,EMAIL_FROM:process.env.EMAIL_FROM,
CARGUS_API_KEY:process.env.CARGUS_API_KEY,SMARTBILL_USER:process.env.SMARTBILL_USER,SMARTBILL_TOKEN:process.env.SMARTBILL_TOKEN,
ADMIN_NOTIFY_EMAIL:process.env.ADMIN_NOTIFY_EMAIL,
STATUS_EMAIL_ENABLED:process.env.STATUS_EMAIL_ENABLED||"1"};