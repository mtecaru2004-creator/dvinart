import express from "express";
import path from "path";
import { fileURLToPath } from "url";import cors from "cors";
import passport from "passport";
import {config} from "./config.js";
import {cookieParser} from "./middleware/cookies.js";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import catalogRoutes from "./routes/catalog.routes.js";
import ordersRoutes from "./routes/orders.routes.js";
import accountRoutes from "./routes/account.routes.js";
import reviewsRoutes from "./routes/reviews.routes.js";
import paymentsRoutes from "./routes/payments.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import uploadRoutes from "./routes/upload.routes.js";
import stripeWebhook from "./routes/stripe.webhook.routes.js";
import seoRoutes from "./routes/seo.routes.js";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app=express();
app.use(cors({origin: config.FRONTEND_ORIGIN, credentials:true}));
app.use(cookieParser);
// Stripe webhook must be mounted before JSON parser
app.use("/api/webhooks/stripe", express.raw({type:"application/json"}), stripeWebhook);
app.use(express.json({limit:"2mb"}));
app.use(passport.initialize());
// Public uploads (for admin product images)
app.use("/uploads", express.static(path.join(__dirname, "..", "public-uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/catalog", catalogRoutes);
app.use("/api/orders", ordersRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/", seoRoutes);

app.get("/health",(req,res)=>res.json({ok:true}));
app.listen(config.PORT,()=>console.log("API on",config.SITE_URL));
