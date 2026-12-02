// Public numbers from Roblox for games with his work, cached at the edge.
const IDS={gag:7436755782,gag2:10200395747,eo:9796441304,nv:10475012694,fh:10771744186,mt:5851743616,bg:7498898979,fw:8652165167,sl:7395930870,bb:5026970880,by:8572854650};
// other games with his art; they count only in the totals
const MORE=[8251982469,6795464853,7286945342,3940462637,6790642792,7511994298,6751400610,7233360845,6998641331,4234745929,4283593853,4283594626,4295108146,6543531482,4401741344,6565403286,4553022561,4554386967,6687816177,6483473515,6423513550,6498104254,4847646169,4880951787,5000122605,5011041233,5026144648,5048583566,5065575559,5178263011,5250362373,5264598701,5340520081,5484216641,5501536091,5574113213,5643802463,5662347184,5690246134,5775804552,5824896103,5880419305,5891241053,5918399007,5970598956,5976020326,6037282609,6042946763,6070164986,6153301575,6172721363,6200383967,6303216512,6914719372,3149100453,6642924933,3322010016,6491858382];
export default async()=>{
  const r=await fetch('https://games.roblox.com/v1/games?universeIds='+Object.values(IDS).join(','),{signal:AbortSignal.timeout(6000)}).catch(()=>null);
  if(!r?.ok)return new Response('',{status:502});
  const by=new Map((await r.json()).data.map(g=>[g.id,g])),out={all:0,live:0};
  for(const[k,id]of Object.entries(IDS)){const g=by.get(id);out[k]=g?.visits||0;out.all+=out[k];out.live+=g?.playing||0}
  for(let i=0;i<MORE.length;i+=50){const q=await fetch('https://games.roblox.com/v1/games?universeIds='+MORE.slice(i,i+50).join(','),{signal:AbortSignal.timeout(6000)}).catch(()=>null);if(!q?.ok){out.all=0;out.live=0;break}for(const g of(await q.json()).data){out.all+=g.visits||0;out.live+=g.playing||0}}
  return Response.json(out,{headers:{'cache-control':'public, max-age=300','netlify-cdn-cache-control':'public, max-age=300'}});
};
