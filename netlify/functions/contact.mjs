// Sends the contact form to a Discord channel. DISCORD_WEBHOOK lives in the host's environment and never reaches the browser.
const clean=(v,n)=>String(v??'').replace(/[`@]/g,'').trim().slice(0,n)||'-';
const seen=new Map();
export default async(req,ctx)=>{
  if(req.method!=='POST')return new Response('',{status:405});
  const hook=process.env.DISCORD_WEBHOOK;if(!hook)return new Response('',{status:503});
  const ip=ctx.ip||'?',now=Date.now();if(now-(seen.get(ip)||0)<20000)return new Response('',{status:429});
  let b;try{b=await req.json()}catch{return new Response('',{status:400})}
  const id='REQ-'+now.toString(36).toUpperCase().slice(-6);
  if(b.website)return Response.json({id});
  if(!String(b.discord||'').trim()||!String(b.message||'').trim())return new Response('',{status:400});
  seen.set(ip,now);
  const fields=[{name:'Discord',value:clean(b.discord,40),inline:true},{name:'Link',value:clean(b.game,200),inline:true},{name:'Message',value:clean(b.message,1000)}];
  const r=await fetch(hook,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({allowed_mentions:{parse:[]},embeds:[{title:`${id} · ${clean(b.type,30)}`,color:879020,fields,timestamp:new Date(now).toISOString()}]})});
  return r.ok?Response.json({id}):new Response('',{status:502});
};
