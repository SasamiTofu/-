const express = require("express");
const fs = require("fs");
const path = require("path");
require("dotenv").config();
const app = express();
app.use(express.json({limit:"2mb"}));
app.use(express.static(path.join(__dirname,"public")));
const SAVE=path.join(__dirname,"world-save.json");
const defaultState={
 started:false, day:1, time:"朝", location:"トレセン学園・正門", player:{name:"",appearance:"",personality:"",department:"",background:"",goal:"",extra:"",age:"",gender:"",stats:{体力:70,気力:70,学園生活:0,トレーニング:0}},
 cast:[
 {name:"スペシャルウィーク",profile:"明るく前向き。努力家で、仲間と一緒に夢を追う。",department:"トレーニング",affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ出会っていない",history:[]},
 {name:"サイレンススズカ",profile:"静かで芯が強い。自分の走りを追求する。",department:"トレーニング",affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ出会っていない",history:[]},
 {name:"トウカイテイオー",profile:"明るく自信家。大きな夢を持ち、挑戦を楽しむ。",department:"トレーニング",affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ出会っていない",history:[]},
 {name:"メジロマックイーン",profile:"上品で誇り高い。礼儀正しく努力を重ねる。",department:"トレーニング",affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ出会っていない",history:[]},
 {name:"ゴールドシップ",profile:"自由奔放で予測不能。独特の発想で周囲を振り回す。",department:"トレーニング",affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ出会っていない",history:[]},
 {name:"ダイワスカーレット",profile:"負けず嫌いで努力家。強い自負と情熱を持つ。",department:"トレーニング",affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ出会っていない",history:[]},
 {name:"ウオッカ",profile:"気取らず豪快。かっこよさに憧れ、勝負に熱い。",department:"トレーニング",affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ出会っていない",history:[]},
 {name:"ナイスネイチャ",profile:"気さくで現実的。自分を卑下しがちだが優しい。",department:"トレーニング",affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ出会っていない",history:[]},
 {name:"ライスシャワー",profile:"内気で優しい。誰かを傷つけることを恐れる。",department:"トレーニング",affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ出会っていない",history:[]},
 {name:"ミホノブルボン",profile:"規律を重んじ、目標に向かって淡々と努力する。",department:"トレーニング",affection:0,trust:0,rivalry:0,dependence:0,summary:"まだ出会っていない",history:[]}
 ],
 inbox:[],board:[{title:"新学期、学園に新しい生徒が来るらしい",author:"匿名",body:"正門で見かけたって話、ほんと？",replies:2,day:1}],logs:[],memories:{},unread:0
};
let state=load();
function load(){try{return JSON.parse(fs.readFileSync(SAVE,"utf8"))}catch{return structuredClone(defaultState)}}
function save(){fs.writeFileSync(SAVE,JSON.stringify(state,null,2))}
function log(text){state.logs.unshift({day:state.day,time:state.time,text});state.logs=state.logs.slice(0,80)}
app.get("/api/state",(req,res)=>res.json(state));
app.post("/api/newgame",(req,res)=>{state=structuredClone(defaultState);state.player={...state.player,...req.body};state.started=true;state.day=1;state.time="朝";state.location="トレセン学園・正門";log(`${state.player.name}はトレセン学園にやってきた。`);save();res.json(state)});
app.post("/api/player",(req,res)=>{state.player={...state.player,...req.body};save();res.json(state.player)});
app.post("/api/action",async(req,res)=>{const {action}=req.body;state.day++;state.time=["朝","昼","夕方","夜"][state.day%4];state.player.stats.体力=Math.max(0,Math.min(100,state.player.stats.体力-8));state.player.stats.気力=Math.max(0,Math.min(100,state.player.stats.気力-3));state.player.stats.学園生活+=1;state.location=action.includes("トレ")?"トレーニング場":action.includes("掲示板")?"学園掲示板":action.includes("休")?"寮":"学園内";log(`あなたは「${action}」を選んだ。`);await npcTick();save();res.json({state,story:await ai(`主人公が「${action}」を行った場面を小説風に描写。景色、仕草、心理、会話を含め、最低3段落。主人公名:${state.player.name}。現在:${state.day}日目${state.time}。`)})});
app.get("/api/cast",(req,res)=>res.json(state.cast));
app.get("/api/character/:name",(req,res)=>res.json(state.cast.find(c=>c.name===req.params.name)||{}));
app.post("/api/chat",async(req,res)=>{let {name,message}=req.body;let c=state.cast.find(x=>x.name===name);if(!c)return res.status(404).json({error:"キャラが見つかりません"});let story=await ai(`${name}との自由会話。キャラ設定:${c.profile}。主人公設定:${JSON.stringify(state.player)}。関係性:${c.summary}。プレイヤーの発言:${message}。会話として自然に返答し、地の文も加えて小説風に。`);c.history.push({day:state.day,from:"player",text:message},{day:state.day,from:name,text:story});c.affection+=1;c.trust+=1;c.summary="会話を重ねている";log(`${name}と会話した。`);save();res.json({story,character:c})});
app.post("/api/inbox",(req,res)=>{state.inbox.unshift({id:Date.now(),from:req.body.from||state.cast[Math.floor(Math.random()*state.cast.length)].name,text:req.body.text||"今、少し話せる？",day:state.day,read:false});state.unread++;save();res.json(state.inbox)});
app.get("/api/inbox",(req,res)=>res.json(state.inbox));
app.post("/api/inbox/read/:id",(req,res)=>{let m=state.inbox.find(x=>x.id==req.params.id);if(m&&!m.read){m.read=true;state.unread=Math.max(0,state.unread-1)}save();res.json(state.inbox)});
app.get("/api/board",(req,res)=>res.json(state.board));
app.post("/api/board",(req,res)=>{state.board.unshift({title:req.body.title,author:"匿名",body:req.body.body,replies:0,day:state.day});save();res.json(state.board)});
app.post("/api/board/reply",(req,res)=>{let t=state.board.find(x=>x.title===req.body.title);if(t)t.replies++;state.board.unshift({title:"Re: "+req.body.title,author:"匿名",body:req.body.body,replies:0,day:state.day});save();res.json(state.board)});
app.post("/api/world/advance",async(req,res)=>{state.day++;state.time="朝";await npcTick();save();res.json({state,story:await ai("学園で今日起こった出来事を長めの小説風に描写。NPCの自律生活も含める。")})});
app.get("/api/logs",(req,res)=>res.json(state.logs));
app.post("/api/ai",async(req,res)=>res.json({text:await ai(req.body.prompt||"")})); 
async function ai(prompt){if(!process.env.OPENAI_API_KEY)return "（APIキー未設定のため簡易描写）学園の風が吹き抜け、周囲の生徒たちがそれぞれの日常を送っている。";try{let r=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+process.env.OPENAI_API_KEY},body:JSON.stringify({model:process.env.OPENAI_MODEL||"gpt-4.1-mini",input:prompt})});let j=await r.json();return j.output?.flatMap(x=>x.content||[]).filter(x=>x.type==="output_text").map(x=>x.text).join("\n")||"描写を取得できませんでした。"}catch(e){return "AI接続に失敗しました。APIキーとRenderのログを確認してください。"}}
async function npcTick(){let c=state.cast[Math.floor(Math.random()*state.cast.length)];state.board.unshift({title:"学園の小さな噂："+c.name,author:"匿名",body:`今日、${c.name}が誰かと話していたらしい。何の話だったんだろう？`,replies:Math.floor(Math.random()*5),day:state.day});state.board=state.board.slice(0,60);if(Math.random()<.65)state.inbox.unshift({id:Date.now()+Math.floor(Math.random()*1000),from:c.name,text:["今日、学園で見かけたよ。元気？","今度一緒に話さない？","ちょっと気になることがあるんだ。"][Math.floor(Math.random()*3)],day:state.day,read:false});state.unread=state.inbox.filter(x=>!x.read).length;log(`${c.name}が学園で過ごしている。`)}
app.listen(process.env.PORT||3000,()=>console.log("Tresen World running"));
