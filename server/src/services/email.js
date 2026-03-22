import nodemailer from "nodemailer";import {config} from "../config.js";
export function makeTransport(){
  if(!config.SMTP_HOST) return null;
  return nodemailer.createTransport({host:config.SMTP_HOST,port:Number(config.SMTP_PORT||587),secure:false,
    auth:{user:config.SMTP_USER,pass:config.SMTP_PASS}});
}
export async function sendMail({to,subject,html}){
  const t=makeTransport();
  if(!t){ console.log("[email disabled]", subject, "to", to); return; }
  await t.sendMail({from:config.EMAIL_FROM,to,subject,html});
}
