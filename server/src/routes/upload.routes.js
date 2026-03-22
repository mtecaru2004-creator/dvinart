import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

const r=express.Router();

const uploadDir = path.join(process.cwd(),"server","public-uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req,file,cb)=>cb(null, uploadDir),
  filename: (req,file,cb)=>{
    const ext = path.extname(file.originalname || "").toLowerCase() || ".jpg";
    const safeExt = [".jpg",".jpeg",".png",".webp",".gif"].includes(ext) ? ext : ".jpg";
    const name = `up_${Date.now()}_${Math.random().toString(16).slice(2)}${safeExt}`;
    cb(null, name);
  }
});

const upload=multer({storage,limits:{fileSize:12*1024*1024}});

r.post("/", upload.single("image"), (req,res)=>{
  const filename = req.file.filename;
  const publicUrl = `/uploads/${filename}`;
  res.json({filename, publicUrl});
});

export default r;
