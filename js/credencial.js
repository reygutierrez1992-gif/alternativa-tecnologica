/* CREDENCIAL DE SOCIO (alta, ingreso, QR diario) y VERIFICACIÓN (lo que ve el comercio al escanear). */
let SOC=localStorage.getItem('soc')||'',credT=null;
const apiS=(p,b)=>api(p,b,SOC);
function sinPegarClave(c1,c2,m){
 c1.addEventListener('copy',e=>e.preventDefault());c1.addEventListener('cut',e=>e.preventDefault());
 const noPegar=e=>{e.preventDefault();m.className='msg err';m.textContent='Escribí la clave de nuevo sin pegarla.'};
 c2.addEventListener('paste',noPegar);c2.addEventListener('drop',noPegar);
 c2.addEventListener('input',()=>{if(m.textContent=='Escribí la clave de nuevo sin pegarla.'||m.textContent=='Las claves no coinciden. Escribilas de nuevo.')m.textContent=''})}
function credForm(box,modo){modo=modo||'reg';
 box.innerHTML='<div class="seg"><button data-m="reg" class="'+(modo=='reg'?'on':'')+'">Quiero mi credencial</button><button data-m="log" class="'+(modo=='log'?'on':'')+'">Ya me registré</button></div>'
 +(modo=='reg'?'<form class="card" id="fc" style="max-width:600px"><div class="g">'+fld('Nombre completo','nombre','','required autocomplete="name" maxlength="80"')+fld('DNI (sin puntos)','dni','','required inputmode="numeric" pattern="\\d{7,8}" maxlength="8"')+fld('Legajo (5 números)','legajo','','required inputmode="numeric" pattern="\\d{5}" maxlength="5"')+'<label>Carrera<select name="carrera" required>'+carrOpts()+'</select></label>'+fld('Elegí una clave (mín. 6 caracteres)','clave','','required minlength="6" type="password" autocomplete="new-password"')+fld('Confirmá tu clave (sin pegar)','clave2','','required minlength="6" type="password" autocomplete="new-password"')+'</div>'+acepto+'<p class="sm">AT revisa tu solicitud. Cuando esté aprobada, vas a ver tu credencial en esta misma pantalla.</p><p><button class="btn" id="fcb">Enviar solicitud</button></p><div class="msg" id="fm" role="status" aria-live="polite"></div></form>'
 :'<form class="card" id="fc" style="max-width:420px">'+fld('Legajo','legajo','','required inputmode="numeric" pattern="\\d{5}" maxlength="5"')+'<br>'+fld('Clave','clave','','required type="password" autocomplete="current-password"')+'<p><button class="btn" id="fcb">Ingresar</button></p><p class="sm" style="margin:12px 0 0">¿Olvidaste tu clave? Escribinos por Instagram para pedir un restablecimiento.</p><div class="msg" id="fm" role="status" aria-live="polite"></div></form>');
 box.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>credForm(box,b.dataset.m));
 const f=$('#fc'),m=$('#fm');
 if(modo=='reg')sinPegarClave(f.clave,f.clave2,m);
 f.onsubmit=async ev=>{ev.preventDefault();const b=$('#fcb'),d=Object.fromEntries(new FormData(ev.target));
  if(modo=='reg'&&d.clave!==d.clave2){m.className='msg err';m.textContent='Las claves no coinciden. Escribilas de nuevo.';f.clave2.focus();return}
  b.disabled=true;m.className='msg';m.textContent='Enviando…';
  try{if(modo=='reg')d.acepto=ev.target.acepto.checked;const j=await api(modo=='reg'?'/socio/registro':'/socio/login',d,'');SOC=j.token;localStorage.setItem('soc',SOC);renderCred()}catch(e){msgE(m,e);b.disabled=false}}}
const ESTC={pendiente:['e-pe','EN REVISIÓN','Recibimos tu solicitud. AT la está revisando: cuando se apruebe, vas a ver tu credencial acá.'],rechazado:['e-no','NO APROBADA','Tu solicitud no fue aprobada. Escribinos por Instagram si creés que es un error.'],inactivo:['e-no','INACTIVA','Tu credencial está inactiva. Consultá con AT.'],vencido:['e-no','VENCIDA','Tu credencial venció. Consultá con AT para renovarla.']};
async function renderCred(){clearInterval(credT);const box=$('#cbox');
 if(!SOC)return credForm(box);
 const salir='<button class="btn ghost" id="cout">Cerrar sesión</button> <button class="btn ghost" id="cbaja">Darme de baja</button>',bind=()=>{const o=$('#cout');if(o)o.onclick=()=>{SOC='';localStorage.removeItem('soc');renderCred()};const a=$('#cact');if(a)a.onclick=renderCred;const bj=$('#cbaja');if(bj)bj.onclick=async()=>{if(!confirm('¿Eliminar tu credencial y tus datos de socio? No se puede deshacer.'))return;try{await apiS('/socio/baja',{});SOC='';localStorage.removeItem('soc');renderCred()}catch(e){alert(e.message)}}};
 try{const s=await apiS('/socio/yo');
  if(s.cambiar){
   box.innerHTML='<form class="card" id="fcc" style="max-width:460px"><h3 style="margin:0 0 6px">Elegí una nueva clave</h3><p class="sm" style="margin:0 0 14px">Hola '+esc(s.nombre)+'. Tu clave fue restablecida por AT. Para ver tu credencial, elegí una clave nueva (mínimo 6 caracteres, distinta de tu DNI).</p>'+fld('Nueva clave (mín. 6 caracteres)','clave','','required minlength="6" type="password" autocomplete="new-password"')+'<br>'+fld('Confirmá tu nueva clave (sin pegar)','clave2','','required minlength="6" type="password" autocomplete="new-password"')+'<p class="row" style="margin-top:16px"><button class="btn" id="fccb">Guardar nueva clave</button><button type="button" class="btn ghost" id="cout">Cerrar sesión</button></p><div class="msg" id="fccm" role="status" aria-live="polite"></div></form>';
   const f=$('#fcc'),m=$('#fccm');sinPegarClave(f.clave,f.clave2,m);bind();
   f.onsubmit=async ev=>{ev.preventDefault();const b=$('#fccb'),d=Object.fromEntries(new FormData(ev.target));
    if(d.clave!==d.clave2){m.className='msg err';m.textContent='Las claves no coinciden. Escribilas de nuevo.';f.clave2.focus();return}
    b.disabled=true;m.className='msg';m.textContent='Guardando…';
    try{await apiS('/socio/clave',{clave:d.clave});renderCred()}catch(e){msgE(m,e);b.disabled=false}};
   return}
  if(!s.activo){const m=ESTC[s.estado]||['e-no',s.estado,''];box.innerHTML='<div class="cred"><div class="ch"><span class="brandc"><img class="ins" src="images/icono-at.png" alt=""><b>ALTERNATIVA TECNOLÓGICA</b></span><span class="ce '+m[0]+'">'+m[1]+'</span></div><div class="cb2"><div class="cname">'+esc(s.nombre)+'</div><div class="cdni">DNI '+esc(s.dni)+'</div><p>'+m[2]+'</p><p class="row" style="justify-content:center"><button class="btn sec" id="cact">Actualizar estado</button>'+salir+'</p></div></div>';return bind()}
  const dibujar=q=>{$('#qrb').innerHTML=QR.svg(location.origin+location.pathname+'#v='+q)};
  box.innerHTML='<div class="cred"><div class="ch"><span class="brandc"><img class="ins" src="images/icono-at.png" alt=""><b>ALTERNATIVA TECNOLÓGICA</b></span><span class="ce e-ok">'+I('check')+'ACTIVO</span></div><div class="cb2"><div class="cname">'+esc(s.nombre)+'</div><div class="cdni">DNI '+esc(s.dni)+' · Legajo '+esc(s.legajo)+'</div><div class="sm">'+esc(s.carrera)+'</div><div class="qrbox" id="qrb"></div><p class="sm">Este QR es válido solo por hoy y se renueva todos los días. Mostralo en el comercio para usar tu descuento.'+(s.vence?' Vigente hasta '+fdate(s.vence)+'.':'')+'</p>'+salir+'</div></div>';
  dibujar(s.qr);bind();
  credT=setInterval(async()=>{if(document.hidden||$('#club').hidden||$('#clubCred').hidden)return;try{const n=await apiS('/socio/yo');if(n.activo)dibujar(n.qr);else renderCred()}catch(e){}},1800000)}
 catch(e){if(/Sesión|registro ya no/.test(e.message)){SOC='';localStorage.removeItem('soc');return credForm(box)}box.innerHTML='<p class="msg err">'+esc(e.message)+'</p>'}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&SOC&&!$('#club').hidden&&!$('#clubCred').hidden)renderCred()});

async function verif(tok){show('verificar');const box=$('#verificar'),lid=localStorage.getItem('miLocal')||'';box.innerHTML='<p class="sm">Verificando…</p>';
 try{const r=await api('/verificar',{token:tok,localId:lid||undefined},''),ok=r.estado=='ACTIVO';
  box.innerHTML='<h2 class="t" style="margin:0 0 20px;text-align:center">Verificación de socio</h2><div class="vres '+(ok?'ok':'no')+'"><div class="insg"><img src="images/icono-at.png" alt="Insignia de AT"></div><b>'+(ok?'ACTIVO':'INACTIVO')+'</b><div>'+esc(r.fecha)+'</div><div class="vn">'+esc(r.nombre)+'</div><div>DNI '+esc(r.dni)+'</div><div>'+esc(r.carrera)+'</div></div>'
  +(lid?'<p class="sm" style="text-align:center;margin-top:16px">Uso registrado en <b>'+esc(r.local)+'</b>. <a href="#" id="chl">Cambiar comercio</a></p>':'<div class="card" style="max-width:460px;margin:18px auto 0"><label>¿En qué comercio estás? Así registramos el uso.<select id="sl"><option value="">Elegí tu comercio</option>'+LOC.map(l=>'<option value="'+esc(l.id)+'">'+esc(l.nombre)+'</option>').join('')+'</select></label></div>');
  const sl=$('#sl');if(sl)sl.onchange=()=>{if(sl.value){localStorage.setItem('miLocal',sl.value);verif(tok)}};
  const c=$('#chl');if(c)c.onclick=e=>{e.preventDefault();localStorage.removeItem('miLocal');verif(tok)}}
 catch(e){box.innerHTML='<h2 class="t" style="margin:0 0 20px;text-align:center">Verificación de socio</h2><div class="vres no"><b style="font-size:1.6rem">No se pudo verificar</b><div>'+esc(e.message)+'</div></div>'}}
