import express from "express";
import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";
dotenv.config();
const app=express(); app.use(express.json({limit:"1mb"})); app.use(express.static("public"));
const DB=path.resolve("world-save.json"), key=process.env.OPENAI_API_KEY, model=process.env.OPENAI_MODEL||"gpt-4.1-mini";
const blank=()=>({world:{day:1,location:"トレセン学園",events:[]},player:{name:"あなた",profile:""},characters:{},storyLog:[],posts:[]});
async function load(){try{return JSON.parse(await fs.readFile(DB,"utf8"))}catch{return blank()}}
async function save(d){await fs.writeFile(DB,JSON.stringify(d,null,2),"utf8")}
const db=await load();
function charState(name){db.characters[name]??={relation:{affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ交流が少ない。"},memories:[],chat:[],profile:{}};return db.characters[name]}
app.get("/api/state",(req,res)=>res.json(db));
app.post("/api/player",(req,res)=>{db.player={...db.player,...req.body};save(db);res.json({ok:true})});
app.post("/api/character/:name/relation",(req,res)=>{let c=charState(req.params.name);c.relation={...c.relation,...req.body};save(db);res.json(c.relation)});
app.post("/api/board",(req,res)=>{db.posts.unshift({text:req.body.text||"",date:new Date().toISOString(),author:"匿名"});db.posts=db.posts.slice(0,200);save(db);res.json(db.posts)});
app.post("/api/ai",async(req,res)=>{
 if(!key)return res.status(500).json({error:"OPENAI_API_KEYが未設定です"});
 const b=req.body||{}, name=b.character||"";
 const c=name?charState(name):null;
 const canon=JSON.parse(await fs.readFile(path.resolve("public/characters.json"),"utf8"));
 const profile=(c?.profile&&Object.keys(c.profile).length)?c.profile:(canon[name]||{});
 let instructions,input;
 const memory=`主人公プロフィール:${JSON.stringify(db.player)}\n世界状態:${JSON.stringify(db.world)}\n対象キャラ:${name}\nキャラ設定(ゲーム版優先の要約データ):${JSON.stringify(profile)}\n主人公との関係値:${JSON.stringify(c?.relation||{})}\nこのキャラが覚えている重要な思い出:${JSON.stringify(c?.memories||[])}\n直近の個別会話:${JSON.stringify(c?.chat?.slice(-12)||[])}\n直近の世界ログ:${JSON.stringify(db.storyLog.slice(-15))}`;
 if(b.type==="story"){instructions="ウマ娘世界の没入型シミュレーション小説の描写担当。ゲーム版のキャラ設定を優先し、アニメ・漫画独自設定を混ぜない。ユーザーの意図を保ち、情景・仕草・空気・キャラの反応を描写する。台詞は話者が分かるように分け、読み応えある数段落で自然な日本語。ユーザーの行動を勝手に決め切らない。設定や記憶にない事実を断定しない。"+memory;input=`ユーザーの行動:${b.action}\n直近の流れ:${JSON.stringify(b.history||[])}`;}
 else if(b.type==="advice"){instructions="物語の次の行動候補を、状況と記憶を踏まえて3つ提案。短く具体的、方向性の異なる案を番号付きで出す。"+memory;input=`入力:${b.action||"自由行動"}\n直近:${JSON.stringify(b.history||[])}`;}
 else if(b.type==="worldtick"){instructions="あなたはウマ娘ゲーム版の世界観を尊重する日常イベント生成AI。主人公が直接行動していない間にも、学園内で起こる自然なNPC同士の交流、練習、噂、小さなトラブルや季節行事を1つ描写する。主人公の行動や選択を勝手に確定しない。キャラ設定データにないことは断定せず、数段落の日本語で臨場感を出す。"+memory;input=`今日の学園で起こる日常イベントを1つ生成。既存ログと重複しないようにする。`+JSON.stringify(db.storyLog.slice(-12));}
 else if(b.type==="chat"){instructions=`あなたは${name}との個別メッセージ会話。ゲーム版のキャラ設定を優先し、参考設定から口調や考え方を自然に表現。主人公との関係と過去の会話・思い出を忘れず、関係を急変させない。公式台詞の引用でなく新しい会話として返す。設定データにない事実は断定しない。`+memory;input=b.message||"";}
 else return res.status(400).json({error:"不明なAIモード"});
 try{const r=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({model,instructions,input})});const d=await r.json();if(!r.ok)return res.status(r.status).json({error:d.error?.message||"APIエラー"});const text=d.output?.flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n")||"返答なし";
 if(b.type==="story"||b.type==="worldtick"){db.storyLog.push({day:db.world.day,action:b.type==="worldtick"?"学園の日常イベント":b.action,result:text});db.storyLog=db.storyLog.slice(-250);if(name){c.chat.push({role:"user",content:b.action},{role:"assistant",content:text});c.chat=c.chat.slice(-80);}}
 if(b.type==="chat"){c.chat.push({role:"user",content:b.message},{role:"assistant",content:text});c.chat=c.chat.slice(-80);}
 if(b.type==="advice"){}
 await save(db);res.json({text});
 }catch(e){res.status(500).json({error:e.message})}
});
app.post("/api/memory/:name",(req,res)=>{let c=charState(req.params.name);if(req.body.memory)c.memories.unshift({text:req.body.memory,date:new Date().toISOString()});c.memories=c.memories.slice(0,100);if(req.body.relation)c.relation={...c.relation,...req.body.relation};save(db);res.json(c)});
app.post("/api/world/advance",(req,res)=>{db.world.day++;db.world.events.unshift(req.body.event||"新しい一日が始まった");db.world.events=db.world.events.slice(0,100);save(db);res.json(db.world)});
app.listen(process.env.PORT||3000,()=>console.log("トレセン・ワールド起動 http://localhost:3000"));
