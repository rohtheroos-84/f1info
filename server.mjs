import {seasonPlan,finderPlan} from './homepage/plan.mjs';
import {seasonStory} from './season.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {directory, compare} from './homepage/wins.mjs';
import {request} from './jolpica.mjs';

const types = {html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',svg:'image/svg+xml',json:'application/json'};

export function preview(get=request) {
  let roster, expires=0, pending;
  async function drivers() {
    if (Date.now()<expires) return roster;
    pending ??= directory(get).then(rows=>{
      roster = rows.map(({driverId,givenName,familyName,dateOfBirth})=>({driverId,givenName,familyName,dateOfBirth}));
      expires = Date.now()+3600000;
      return roster;
    }).finally(()=>{pending=undefined;});
    return pending;
  }

  return createServer(async (req,res)=>{
    const host = '127.0.0.1:'+req.socket.localPort;
    const send = (status,body,type='application/json')=>{
      res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
        'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'});
      res.end(type==='application/json' && !Buffer.isBuffer(body) ? JSON.stringify(body) : body);
    };
    if(req.headers.host!==host || req.method!=='GET') return send(403,{error:'Local GET requests only.'});
    const path=req.url.split('?')[0];
    if(path.startsWith('/api/')){
      if ((req.headers.origin && req.headers.origin!=='http://'+host) ||
          ['cross-site','same-site'].includes(req.headers['sec-fetch-site'])) return send(403,{error:'Local access only.'});
      try {
        if(path==='/api/drivers') return send(200,await drivers());
        const season=path.match(/^\/api\/(season-wins|outside-ten)\/(\d{4})$/);
        if (season) {
          let plan;
          try { plan=(season[1]==='outside-ten'?finderPlan:seasonPlan)(Number(season[2])); }
          catch(error) { return send(400,{error:error.message}); }
          const story=await seasonStory(plan,get);
          return send(200,{...story,retrieved:new Date().toISOString()});
        }
        const match=path.match(/^\/api\/compare\/([\w-]+)\/([\w-]+)$/);
        if(!match) return send(404,{error:'Unknown comparison route.'});
        const list=await drivers();
        const pair=match.slice(1).map(id=>list.find(d=>d.driverId===id));
        if(!pair.every(Boolean) || pair[0]===pair[1]) return send(400,{error:'Choose two different listed drivers.'});
        const rows=await compare(pair,get);
        return send(200,{drivers:rows,retrieved:new Date().toISOString()});
      } catch(error) {
        return send(502,{error:error.message});
      }
    }
    const file=path==='/'?'index.html':path.slice(1);
    const type=types[file.split('.').pop()];
    if (!/^[\w-]+\.[a-z]+$/.test(file) || typeof type!=='string') return send(404,{error:'Unknown file.'});
    try { send(200,await readFile(new URL('./homepage/'+file,import.meta.url)),type); }
    catch { send(404,{error:'File unavailable.'}); }
  });
}

if(import.meta.main) preview().listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'));
