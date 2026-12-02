// Current Discord names and avatars by account id (names change, ids do not). Needs DISCORD_BOT_TOKEN; without it the page keeps its built-in names.
const ME='386518406762856448';
const IDS=[ME,'741031510299246742','494138470898335754','270991438894989313','649416944344104981','467753478538788878','409158623034343424','221801279708594176','896882832352370688','1237836303610150984','766528278994485268','282447237504827393','690109384600322088','539562821965447197'];
export default async()=>{
  const t=process.env.DISCORD_BOT_TOKEN;if(!t)return new Response('',{status:204});
  const out={};
  for(const id of IDS){
    const r=await fetch('https://discord.com/api/v10/users/'+id,{headers:{authorization:'Bot '+t},signal:AbortSignal.timeout(4000)}).catch(()=>null);
    if(r?.status===429)break;
    if(r?.ok){const u=await r.json();out[id]={u:u.username,n:u.global_name||u.username,a:u.avatar?`https://cdn.discordapp.com/avatars/${id}/${u.avatar}.webp?size=256`:''}}
  }
  return Response.json(out,{headers:{'cache-control':'public, max-age=3600','netlify-cdn-cache-control':'public, max-age=21600, stale-while-revalidate=86400'}});
};
