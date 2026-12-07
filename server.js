const express = require("express");
const fs = require("fs");
const path = require("path");
require("dotenv").config();
const app = express();
app.use(express.json({limit:"2mb"}));
app.use(express.static(path.join(__dirname,"public")));
const SAVE=path.join(__dirname,"world-save.json");
function buildCast(){
 const roster=JSON.parse(fs.readFileSync(path.join(__dirname,"public/characters.json"),"utf8"));
 const profiles=JSON.parse(fs.readFileSync(path.join(__dirname,"public/character_profiles.json"),"utf8"));
 return roster.map(entry=>{const p=profiles[entry.name]||{};return {...entry,profile:p.profile||entry.profile,voiceGuide:p.voiceGuide||"公式の性格・口調を優先し、未確認設定を断定しない。",characterDossier:p,affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ出会っていない",history:[]};});
}

const defaultState={
 started:false, day:1, time:"朝", location:"トレセン学園・正門", player:{name:"",appearance:"",personality:"",department:"",background:"",goal:"",extra:"",age:"",gender:"",stats:{体力:70,気力:70,学園生活:0,トレーニング:0}},
 cast:buildCast(),inbox:[],board:[{title:"新学期、学園に新しい生徒が来るらしい",author:"匿名",body:"正門で見かけたって話、ほんと？",replies:2,day:1}],logs:[],memories:{},unread:0
};
let state=load();
function load(){try{return JSON.parse(fs.readFileSync(SAVE,"utf8"))}catch{return structuredClone(defaultState)}}
function save(){fs.writeFileSync(SAVE,JSON.stringify(state,null,2))}
function log(text){state.logs.unshift({day:state.day,time:state.time,text});state.logs=state.logs.slice(0,80)}
app.get("/api/state",(req,res)=>res.json(state));
app.post("/api/newgame",(req,res)=>{state=structuredClone(defaultState);state.player={...state.player,...req.body};state.started=true;state.day=1;state.clockMinutes=480;state.time="08:00";state.location="トレセン学園・正門";log(`${state.player.name}はトレセン学園にやってきた。`);save();res.json(state)});
app.post("/api/player",(req,res)=>{state.player={...state.player,...req.body};save();res.json(state.player)});
app.post("/api/action",async(req,res)=>{const {action}=req.body;state.clockMinutes=(state.clockMinutes||480)+5;state.time=clockLabel(state.clockMinutes);state.player.stats.体力=Math.max(0,Math.min(100,state.player.stats.体力-(action.includes("休")?-0:1)));state.location=action.includes("トレ")?"トレーニング場":action.includes("掲示板")?"学園掲示板":action.includes("休")?"寮":action.includes("教室")?"教室":action.includes("食堂")?"食堂":"学園内";log(`あなたは「${action}」をした。`);save();res.json({state,story:await ai(`プレイヤーの自由入力行動「${action}」の結果を小説風に描写。景色、仕草、心理、NPCの反応を含め、3段落以上。主人公のセリフや次の行動を勝手に作らない。プレイヤー設定:${JSON.stringify(state.player)}。現在:${state.day}日目${state.time}。`)})});
app.post("/api/free",(req,res)=>{let {text}=req.body;state.clockMinutes=(state.clockMinutes||480)+2;state.time=clockLabel(state.clockMinutes);log(`あなたの行動・発言：「${text}」`);save();res.json({state})});
app.post("/api/sleep",async(req,res)=>{state.day++;state.clockMinutes=480;state.time="朝";state.player.stats.体力=Math.min(100,state.player.stats.体力+25);state.player.stats.気力=Math.min(100,state.player.stats.気力+25);await npcTick();save();res.json({state,story:await ai(`一晩が明けた。学園の翌朝を小説風に描写。主人公の行動は決めず、周囲の様子とNPCの日常を描く。`)})});
function clockLabel(m){m=((m%1440)+1440)%1440;let h=Math.floor(m/60),mi=m%60;return `${String(h).padStart(2,"0")}:${String(mi).padStart(2,"0")}`;}
app.get("/api/cast",(req,res)=>res.json(state.cast));
app.get("/api/character/:name",(req,res)=>res.json(state.cast.find(c=>c.name===req.params.name)||{}));
app.post("/api/chat",async(req,res)=>{let {name,message}=req.body;state.clockMinutes=(state.clockMinutes||480)+2;state.time=clockLabel(state.clockMinutes);let c=state.cast.find(x=>x.name===name);if(!c)return res.status(404).json({error:"キャラが見つかりません"});let story=await ai(`${name}との自由会話。キャラ設定:${c.profile}。個別キャラクターデータ:${JSON.stringify(c.characterDossier||{})}。口調・演技指針:${c.voiceGuide||'公式設定に沿い、性格を崩さない'}。未確認事項は創作で断定せず、キャラ固有の価値観・話し方・関係性を優先する。キャラ本人として自然な反応を返し、説明口調やAIっぽい箇条書きは禁止。主人公設定:${JSON.stringify(state.player)}。関係性:${c.summary}。プレイヤーの発言:${message}。会話として自然に返答し、地の文も加えて小説風に。`);c.history.push({day:state.day,from:"player",text:message},{day:state.day,from:name,text:story});c.affection+=1;c.trust+=1;c.summary="会話を重ねている";log(`${name}と会話した。`);save();res.json({story,character:c})});
app.post("/api/inbox",(req,res)=>{state.inbox.unshift({id:Date.now(),from:req.body.from||state.cast[Math.floor(Math.random()*state.cast.length)].name,text:req.body.text||"今、少し話せる？",day:state.day,read:false});state.unread++;save();res.json(state.inbox)});
app.get("/api/inbox",(req,res)=>res.json(state.inbox));
app.post("/api/inbox/read/:id",(req,res)=>{let m=state.inbox.find(x=>x.id==req.params.id);if(m&&!m.read){m.read=true;state.unread=Math.max(0,state.unread-1)}save();res.json(state.inbox)});
app.get("/api/board",(req,res)=>res.json(state.board));
app.post("/api/board",(req,res)=>{state.board.unshift({title:req.body.title,author:"匿名",body:req.body.body,replies:0,day:state.day});save();res.json(state.board)});
app.post("/api/board/reply",(req,res)=>{let t=state.board.find(x=>x.title===req.body.title);if(t)t.replies++;state.board.unshift({title:"Re: "+req.body.title,author:"匿名",body:req.body.body,replies:0,day:state.day});save();res.json(state.board)});
app.post("/api/world/advance",async(req,res)=>{state.day++;state.clockMinutes=480;state.time="08:00";await npcTick();save();res.json({state,story:await ai("翌朝、学園で起こった出来事を長めの小説風に描写。NPCの自律生活も含める。プレイヤーの行動や発言は決めない。")})});
app.get("/api/logs",(req,res)=>res.json(state.logs));
app.post("/api/ai",async(req,res)=>res.json({text:await ai(req.body.prompt||"")})); 
async function ai(prompt){if(!process.env.OPENAI_API_KEY)return "（APIキー未設定のため簡易描写）学園の風が吹き抜け、周囲の生徒たちがそれぞれの日常を送っている。";try{let r=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+process.env.OPENAI_API_KEY},body:JSON.stringify({model:process.env.OPENAI_MODEL||"gpt-4.1-mini",input:prompt})});let j=await r.json();return j.output?.flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n")||"描写を取得できませんでした。"}catch(e){return "AI接続に失敗しました。APIキーとRenderのログを確認してください。"}}
async function npcTick(){let c=state.cast[Math.floor(Math.random()*state.cast.length)];state.board.unshift({title:"学園の小さな噂："+c.name,author:"匿名",body:`今日、${c.name}が誰かと話していたらしい。何の話だったんだろう？`,replies:Math.floor(Math.random()*5),day:state.day});state.board=state.board.slice(0,60);if(Math.random()<.65)state.inbox.unshift({id:Date.now()+Math.floor(Math.random()*1000),from:c.name,text:["今日、学園で見かけたよ。元気？","今度一緒に話さない？","ちょっと気になることがあるんだ。"][Math.floor(Math.random()*3)],day:state.day,read:false});state.unread=state.inbox.filter(x=>!x.read).length;log(`${c.name}が学園で過ごしている。`)}
app.listen(process.env.PORT||3000,()=>console.log("Tresen World running"));
