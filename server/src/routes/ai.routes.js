import express from "express";import fs from "fs";import path from "path";
import OpenAI from "openai";import {config} from "../config.js";
const r=express.Router();const openai=new OpenAI({apiKey:config.OPENAI_API_KEY});

function promptFromOptions(o){
  return `Orthodox Byzantine icon preview. Keep composition consistent.
Technique: ${o.technique||"n/a"}.
Support: ${o.support||"n/a"}.
Background: ${o.background||"n/a"}.
Filigree: ${o.filigree||"none"}.
Frame: ${o.frameType||"none"}.
Colors: ${o.colors||"traditional"}.
Size label: ${o.size_cm||"n/a"}.
Gold leaf effects realistic. Premium, clean, readable.`.trim();
}

r.post("/preview", async (req,res)=>{
  try{
    const {mode,imagePath,uploadPath,options}=req.body||{};
    let inputPath;
    if(mode==="catalog"){
      inputPath = path.join(process.cwd(),"server","catalog-images", imagePath||"");
    } else {
      inputPath = uploadPath;
    }
    if(!inputPath || !fs.existsSync(inputPath)) return res.status(400).json({error:"Image not found on API"});
    const result = await openai.images.edits({
      model:"gpt-image-1",
      image: fs.createReadStream(inputPath),
      prompt: promptFromOptions(options||{}),
      size:"1024x1024",
      output_format:"png"
    });
    const b64=result.data?.[0]?.b64_json;
    if(!b64) return res.status(500).json({error:"No image returned"});
    res.json({pngBase64:b64});
  }catch(e){
    console.error(e);
    res.status(500).json({error:"AI preview failed"});
  }
});

// generator de la zero (opțional)
r.post("/generate", async (req,res)=>{
  try{
    const {prompt}=req.body||{};
    const result = await openai.images.generate({model:"gpt-image-1", prompt, size:"1024x1024", output_format:"png"});
    const b64=result.data?.[0]?.b64_json;
    res.json({pngBase64:b64});
  }catch(e){
    res.status(500).json({error:"AI generate failed"});
  }
});

export default r;
