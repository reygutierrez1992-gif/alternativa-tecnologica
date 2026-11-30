/* NAVEGACIÓN entre secciones, menú, hash de la URL y carga del panel bajo demanda. */
const SECCIONES=['becas','club','cursos','prestamos','noticias','panel','verificar','baja'];
let CT='desc';
function navPanel(){$('#navPanel').hidden=!TK}
function clubTab(t,sinHash){CT=t;document.querySelectorAll('#clubTabs button').forEach(b=>b.classList.toggle('on',b.dataset.ct==t));$('#clubDesc').hidden=t!='desc';$('#clubCred').hidden=t!='cred';if(t=='cred')renderCred();else clearInterval(credT);if(!sinHash)history.replaceState(null,'',t=='cred'?'#credencial':'#club')}
function show(id,sc){
 if(id=='contacto'){$('#contacto').scrollIntoView({behavior:'smooth'});return} /* Contacto vive en el pie de página */
 const cr=id=='credencial';if(cr)id='club';if(!SECCIONES.includes(id))id='becas';clearInterval(credT);cerrarSec();secAct=(id=='panel'||id=='verificar')?'':id;
 document.querySelectorAll('main section').forEach(s=>s.hidden=s.id!=id);$('#hero').hidden=id!='becas';
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==id));{const on=document.querySelector('nav button.on');if(on&&on.scrollIntoView)on.scrollIntoView({inline:'center',block:'nearest'})}
 if(sc){const h='#'+(id=='panel'?'acceso':(cr||(id=='club'&&CT=='cred'))?'credencial':id);if(location.hash!=h)history.replaceState(null,'',h)}
 if(id=='panel')abrirPanel();if(id=='club')clubTab(cr?'cred':CT,true);if(sc)scrollTo({top:0,behavior:'instant'})}
const irInicio=()=>{history.replaceState(null,'',location.pathname);show('becas');scrollTo({top:0,behavior:'smooth'})};

/* El código del panel solo se descarga cuando alguien entra al panel: primero el ingreso y, tras validar sesión, el resto de pestañas. Para agregar un archivo nuevo, sumarlo a PANEL_MODS. */
const PANEL_BASE=['nucleo'];
const PANEL_MODS=['locales','noticias','usuarios','socios','cursos','prestamos','estadisticas','varios'];
const PANEL_JS=[...PANEL_BASE,...PANEL_MODS];
let panelBaseListo=null,panelModsListo=null;
function cargarScripts(lista){return lista.reduce((p,f)=>p.then(()=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src='js/panel/'+f+'.js?v='+APP_V;s.onload=ok;s.onerror=()=>ko(new Error('No se pudo cargar js/panel/'+f+'.js'));document.head.appendChild(s)})),Promise.resolve())}
function cargarPanelBase(){return panelBaseListo||(panelBaseListo=cargarScripts(PANEL_BASE))}
function cargarPanelMods(){return panelModsListo||(panelModsListo=cargarScripts(PANEL_MODS).catch(e=>{panelModsListo=null;throw e}))}
function cargarPanelJS(){return cargarPanelBase().then(cargarPanelMods)}
async function abrirPanel(){try{await cargarPanelBase();panel()}catch(e){panelBaseListo=null;$('#panel').innerHTML='<p class="msg err">'+esc(e.message)+'</p>'}}

const LOGO_FB='<span class="logo-fb"><svg viewBox="0 0 100 90" aria-hidden="true"><defs><linearGradient id="lg1" x1="0" x2="1"><stop offset="0" stop-color="#3f7ad8"/><stop offset="1" stop-color="#7b57d8"/></linearGradient></defs><path d="M50 4 96 86H4Z" fill="url(#lg1)"/><text x="50" y="74" text-anchor="middle" font-size="34" font-weight="800" fill="#fff" font-family="Sora,sans-serif">AT</text></svg>ALTERNATIVA <br>TECNOLÓGICA</span>';
function abrirTyc(){const d=$('#tyc');if(!d)return;if(!d.open)d.showModal();const b=d.querySelector('.dlg');if(b)b.scrollTop=0}
if($('#tyc'))$('#tyc').addEventListener('click',e=>{if(e.target===$('#tyc'))$('#tyc').close()});
document.querySelectorAll('#home2 img').forEach(i=>{const fb=()=>{i.parentNode.innerHTML=LOGO_FB};i.addEventListener('error',fb);if(i.complete&&i.naturalWidth===0)fb()});
$('#home').onclick=$('#home2').onclick=e=>{e.preventDefault();irInicio()};
document.querySelectorAll('#clubTabs button').forEach(b=>b.onclick=()=>clubTab(b.dataset.ct));
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>show(b.dataset.t,1));
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h.startsWith('v='))verif(h.slice(2));else show(h=='acceso'?'panel':(h||'becas'))});
document.addEventListener('click',e=>{const a=e.target.closest('[data-tyc]');if(a){e.preventDefault();abrirTyc();return}const ck=e.target.closest('[data-cookies]');if(ck){e.preventDefault();$('#cookies').hidden=false;return}const g=e.target.closest('[data-go]');if(g){e.preventDefault();const dl=g.closest('dialog');if(dl&&dl.open)dl.close();show(g.dataset.go,1)}});
