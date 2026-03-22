import bcrypt from "bcrypt";
import { pool } from "../src/db.js";

const [,, email, password] = process.argv;
if(!email || !password || password.length < 8){
  console.log("Usage: node scripts/create-admin.js admin@dvinart.com StrongPass123");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
try{
  await pool.query(
    "INSERT INTO users(email,password_hash,role,is_verified) VALUES($1,$2,'admin',true)",
    [email.toLowerCase(), hash]
  );
  console.log("Admin created:", email);
} catch(e){
  console.error("Failed:", e.message);
} finally {
  await pool.end();
}
