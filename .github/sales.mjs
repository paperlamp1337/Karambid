// Public EUR sales only. No account data, API keys or personal inventory.
import {gzipSync} from 'node:zlib';
const origin='https://karambid.com', endpoint=origin+'/api/publish-sales';
const epoch=()=>Math.floor(Date.now()/1000);
async function get(url,options={}){
 const r=await fetch(url,{...options,redirect:'error',signal:AbortSignal.timeout(45000)});
 if(!r.ok)throw Error('HTTP '+r.status+' from '+new URL(url).hostname);
 return r;
}
async function collect(app){
 const r=await get('https://api.skinport.com/v1/sales/history?app_id='+app+'&currency=EUR',
    {headers:{Accept:'application/json','Accept-Encoding':'br'}});
 const rows=await r.json(), at=epoch(), age=Number(r.headers.get('age')||0);
 if(!Number.isSafeInteger(age)||age<0||age>21600||!Array.isArray(rows)||rows.length<(app===730?18000:3000)||rows.length>100000)throw Error('Stale or partial feed');
 const names=new Set();
 const data=rows.map(row=>{
  const id=[row.market_hash_name,row.version||''],key=JSON.stringify(id);
  if(!id[0]||row.currency!=='EUR'||names.has(key))throw Error('Invalid item');
  names.add(key);
  return [...id,...['last_24_hours','last_7_days','last_30_days','last_90_days'].map(period=>{
   const w=row[period];
   if(!Number.isSafeInteger(w?.volume)||w.volume<0||w.volume>0&&!(w.median>0&&w.avg>0&&w.min>0&&w.max>=w.min))throw Error('Invalid period');
   return w.volume?[w.median,w.volume,w.avg,w.min,w.max]:null;
  })];
 });
 if(data.filter(row=>row[2]).length<80)throw Error('Missing daily sales');
 console.log(app,data.length,'variants, provider cache age',age,'seconds');
 return {app,at,sourceAt:at-age,data};
}
const tables=[];
for(const app of [730,252490])tables.push(await collect(app));
if(process.env.GITHUB_ACTIONS==='true'&&process.env.CHECK_ONLY==='false'){
 const idUrl=new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);
 idUrl.searchParams.set('audience',endpoint);
 const {value}=await (await get(idUrl,{headers:{Authorization:'Bearer '+process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}})).json();
 if(!value)throw Error('Missing publisher identity');
 console.log('::add-mask::'+value);
 for(const table of tables){
   const result=await (await get(endpoint+'?app='+table.app,{method:'POST',
    headers:{Authorization:'Bearer '+value,'Content-Type':'application/octet-stream'},
    body:gzipSync(JSON.stringify(table),{level:6})})).json();
   if(result.at<table.at)throw Error('New table was not stored');
   console.log(table.app,'verified',result.rows,'rows at',new Date(result.at*1000).toISOString());
 }
}
