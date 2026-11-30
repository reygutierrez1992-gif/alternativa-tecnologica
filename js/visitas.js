/* ESTADÍSTICAS DE VISITAS y aviso de cookies. Solo mide si la persona aceptó. */
const SID=()=>{let v=sessionStorage.getItem('sid');if(!v){v=Math.random().toString(36).slice(2,12)+Date.now().toString(36);sessionStorage.setItem('sid',v)}return v};
let secAct='',t0=Date.now();
const esAdminNav=()=>Boolean(TK||localStorage.getItem('noTrack')||location.hash=='#acceso');
const trk=(tipo,seccion,seg)=>{if(esAdminNav()||localStorage.getItem('consent')!='si')return;try{navigator.sendBeacon(CFG.API+'/track',new Blob([JSON.stringify({tipo,sid:SID(),seccion,seg,ref:document.referrer})],{type:'text/plain'}))}catch(e){}};
function iniciarVisitas(){if(esAdminNav()||localStorage.getItem('consent')!='si'||location.hash.startsWith('#v=')||sessionStorage.getItem('ini'))return;sessionStorage.setItem('ini','1');t0=Date.now();trk('ini','inicio',0)}
function consentir(v){localStorage.setItem('consent',v);localStorage.setItem('consentTs',new Date().toISOString());$('#cookies').hidden=true;if(v=='si')iniciarVisitas();else{sessionStorage.removeItem('sid');sessionStorage.removeItem('ini')}}
function cerrarSec(){const s=Math.round((Date.now()-t0)/1000);if(secAct&&s>=1)trk('sec',secAct,s);t0=Date.now()}
$('#ckSi').onclick=()=>consentir('si');$('#ckNo').onclick=()=>consentir('no');$('#cookies').hidden=localStorage.getItem('consent')!==null;
document.addEventListener('click',e=>{const a=e.target.closest('[data-clic]');if(a)trk('clic',a.dataset.clic,0)});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cerrarSec();else t0=Date.now()});addEventListener('pagehide',cerrarSec);
