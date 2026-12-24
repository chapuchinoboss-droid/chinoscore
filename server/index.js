import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
dotenv.config();
const app=express();
app.use(cors());
app.use(express.json());
const PORT=process.env.PORT||4100;
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const clientDist=path.resolve(__dirname,'../client/dist');
const KEY=process.env.API_FOOTBALL_KEY;
const BASE='https://v3.football.api-sports.io';
app.get('/api/health',(req,res)=>res.json({ok:true,providerConfigured:Boolean(KEY),provider:'API-Football'}));
async function providerGet(path,params={}){
  if(!KEY) throw Object.assign(new Error('API_FOOTBALL_KEY is not configured on the server'),{status:503});
  const url=new URL(`${BASE}${path}`);
  for(const [key,value] of Object.entries(params)) if(value!==undefined&&value!==null&&value!=='') url.searchParams.set(key,String(value));
  const response=await fetch(url,{headers:{'x-apisports-key':KEY},signal:AbortSignal.timeout(15000)});
  let payload;
  try{payload=await response.json()}catch{throw Object.assign(new Error('Football provider returned an invalid response'),{status:502});}
  const providerErrors=payload?.errors;
  if(!response.ok) {
    const detail=providerErrors?.requests||providerErrors?.token||providerErrors?.account||providerErrors?.plan||providerErrors;
    const message=typeof detail==='string'?detail:JSON.stringify(detail||'Football provider request failed');
    throw Object.assign(new Error(message),{status:response.status===429?429:response.status});
  }
  if(providerErrors&&Object.keys(providerErrors).length){
    const detail=Object.values(providerErrors).filter(Boolean).map(value=>typeof value==='string'?value:JSON.stringify(value)).join('; ');
    throw Object.assign(new Error(detail||'Football provider returned an error'),{status:502});
  }
  return payload;
}
app.get('/api/fixtures',async(req,res)=>{
  const live=req.query.live;
  const date=req.query.date;
  if(live!=='all'&&(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date))) return res.status(400).json({error:'Provide date as YYYY-MM-DD or live=all'});
  if(!KEY) return res.json({demo:true,response:[],results:0});
  try{
    const params=live==='all'?{live:'all',timezone:'Africa/Accra'}:{date,timezone:'Africa/Accra'};
    const payload=await providerGet('/fixtures',params);
    res.json({demo:false,response:payload.response||[],results:payload.results||0,errors:payload.errors||{}});
  }catch(err){res.status(err.status|| (err.name==='TimeoutError'?504:502)).json({error:err.name==='TimeoutError'?'Football data provider timed out':err.message||'Unable to retrieve football data'});}
});
app.get('/api/fixtures/:id',async(req,res)=>{
  const id=Number(req.params.id);
  if(!Number.isInteger(id)||id<=0) return res.status(400).json({error:'Fixture ID must be a positive integer'});
  if(!KEY) return res.json({demo:true,response:[]});
  try{const payload=await providerGet('/fixtures',{id});res.json({demo:false,response:payload.response||[]});}
  catch(err){res.status(err.status|| (err.name==='TimeoutError'?504:502)).json({error:err.name==='TimeoutError'?'Football data provider timed out':err.message||'Unable to retrieve football data'});}
});
app.get('/api/standings',async(req,res)=>{
  const league=req.query.league,season=req.query.season;
  if(!league||!season) return res.status(400).json({error:'Provide league and season query parameters'});
  if(!KEY) return res.json({demo:true,response:[]});
  try{const payload=await providerGet('/standings',{league,season});res.json({demo:false,response:payload.response||[]});}
  catch(err){res.status(err.status||502).json({error:err.message,details:err.details});}
});
app.get('/api/leagues',async(req,res)=>{
  const season=req.query.season;
  if(!KEY) return res.json({demo:true,response:[]});
  try{const payload=await providerGet('/leagues',{season});res.json({demo:false,response:payload.response||[]});}
  catch(err){res.status(err.status||502).json({error:err.message,details:err.details});}
});
if(process.env.NODE_ENV==='production'){
  app.use(express.static(clientDist));
  app.get('*',(req,res)=>res.sendFile(path.join(clientDist,'index.html')));
}
app.listen(PORT,()=>console.log(`ChinoScore server running on port ${PORT}`));