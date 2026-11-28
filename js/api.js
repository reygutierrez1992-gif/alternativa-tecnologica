/* CONEXIÓN CON EL SERVICIO (Worker de Cloudflare). Todas las llamadas pasan por api(). */
let TK=sessionStorage.getItem('tk')||'',ME=null;
async function api(p,b,tk){tk=tk===undefined?TK:tk;let r;
 try{r=await fetch(CFG.API+p,{method:b?'POST':'GET',headers:{'content-type':'application/json',authorization:'Bearer '+tk},body:b?JSON.stringify(b):undefined})}
 catch(e){let llega=true;try{await fetch(CFG.API+'/me',{mode:'no-cors'})}catch(_){llega=false}
  throw new Error(llega?'El servicio responde pero el navegador lo bloquea. En Cloudflare, SITE_ORIGIN debe ser exactamente https://reygutierrez1992-gif.github.io (sin barra final ni el nombre del repositorio). Corregilo y tocá Deploy.':'No se encuentra el servicio. Revisá que la dirección API de js/config.js sea la de tu Worker (termina en workers.dev) y que el Worker esté publicado.')}
 const j=await r.json().catch(()=>({error:'Respuesta inválida del servicio.'}));if(!r.ok){if(r.status==401&&tk===TK){TK='';sessionStorage.removeItem('tk')}throw new Error(j.error||'Error')}return j}
