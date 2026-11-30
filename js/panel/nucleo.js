/* PANEL · NÚCLEO: ingreso, pestañas, permisos y utilidades que usan todas las pestañas. */
const PRE={club:{locales:'own',directo:false,aprobar:false,noticias:false,analitica:false,auditoria:false,becas:false,socios:false,cursos:false,datos:false,prestamos:false},at:{locales:'all',directo:true,aprobar:true,noticias:true,analitica:true,auditoria:true,becas:true,socios:true,cursos:true,datos:false,prestamos:true}};
const PL=[['directo','Publicar sin necesitar aprobación'],['aprobar','Aprobar o rechazar cambios de otros locales'],['noticias','Gestionar noticias'],['analitica','Ver estadísticas de visitas'],['auditoria','Ver auditoría de cambios'],['becas','Ver la sección Becas de fotocopias'],['socios','Gestionar socios y credenciales'],['cursos','Gestionar visitas y/o cursos'],['datos','Exportar e importar archivos (incluye datos personales)'],['prestamos','Gestionar préstamos de materiales']];
const TIPO={admin:'Administrador AT',at:'Usuario AT',club:'Usuario Club',custom:'Usuario'};

/* Utilidades de edición */
const tabla=(t,h,rows)=>'<h2>'+t+'</h2><div class="tw"><table><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+(rows.length?rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+h.length+'">Sin datos todavía.</td></tr>')+'</table></div>';
const quien=(u,t)=>u?'<b>'+esc(u)+'</b><br><span class="sm">'+new Date(t).toLocaleString('es-AR')+'</span>':'<span class="sm">—</span>';
function img2data(f){return new Promise(ok=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,900/i.width),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.82))};i.src=r.result};r.readAsDataURL(f)})}
const permisoChk='<label class="chk"><input type="checkbox" name="permisoImagen"><span>Declaro que tengo permiso para usar las imágenes, logos y marcas que subo y me hago responsable de ellas.</span></label>';
const imgField=(id,cur)=>'<label>Imagen (tocá para subir una foto)<input type="file" accept="image/*" id="'+id+'"></label><img class="prev" id="'+id+'p" '+(cur?'src="'+esc(cur)+'"':'hidden')+' alt="Vista previa de la imagen elegida">';
function prevHook(id){$('#'+id).onchange=async e=>{const f=e.target.files[0];const pc=document.querySelector('input[name=permisoImagen]');if(pc)pc.required=!!f;if(f){const p=$('#'+id+'p');p.src=await img2data(f);p.hidden=false}}}
const mrow=x=>{x=x||{n:'',p:'',d:'',a:true};return '<div class="mrow"><label>Plato / menú<input class="n" maxlength="60" value="'+esc(x.n)+'"></label><label>Precio $<input class="p" inputmode="decimal" value="'+esc(x.p||'')+'"></label><label>Descuento %<input class="d" inputmode="numeric" value="'+esc(x.d||'')+'"></label><label><input type="checkbox" class="a" style="width:auto"'+(x.a?' checked':'')+'> Disponible</label><button type="button" class="dlg-x mdel" title="Quitar plato" aria-label="Quitar plato">&times;</button></div>'};
const mtxt=m=>(m||[]).map(x=>x.n+(x.p?' $'+x.p:'')+(x.d?' -'+x.d+'%':'')+(x.a?'':' (NO disponible)')).join('; ');
const CAMPOS_LBL={nombre:'Nombre',categoria:'Categoría',activo:'Visible',descripcion:'Descripción',direccion:'Dirección',telefono:'Teléfono / WhatsApp',horario:'Horario',descuento:'Promoción o descuento',condiciones:'Condiciones',vigenteHasta:'Promoción válida hasta',menu:'Menú y precios',novedades:'Novedades',imagenData:'Imagen',imagenAlt:'Texto alternativo de imagen'};
const dif=(o,c)=>{const r=[];Object.keys(c||{}).forEach(k=>{if(k=='permisoImagen')return;const lb=CAMPOS_LBL[k]||k;if(k=='imagenData'){if(c[k])r.push(lb+': nueva imagen');return}const a=k=='menu'?mtxt(o.menu):o[k],b=k=='menu'?mtxt(c.menu):c[k];if(String(a||'')!=String(b||''))r.push(lb+': "'+(a||'')+'" → "'+(b||'')+'"')});return r};
const difCampos=(o,c)=>{const r=[];Object.keys(c||{}).forEach(k=>{if(k=='permisoImagen')return;const lb=CAMPOS_LBL[k]||k;if(k=='imagenData'){if(c[k])r.push(lb);return}const a=k=='menu'?mtxt(o.menu):o[k],b=k=='menu'?mtxt(c.menu):c[k];if(String(a||'')!=String(b||''))r.push(lb)});return r};

/* Archivos CSV (se abren con Excel) */
const csvCell=v=>{v=String(v==null?'':v);if(/^[=+\-@]/.test(v))v="'"+v;return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const csvOut=(cols,rows)=>'\ufeff'+[cols.join(';'),...rows.map(r=>cols.map(c=>csvCell(r[c])).join(';'))].join('\r\n');
function csvSave(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function csvParse(t){t=t.replace(/^\ufeff/,'');const l1=t.split(/\r?\n/)[0],d=l1.split(';').length>=l1.split(',').length?';':',',rows=[];let row=[],cur='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c=='"'){if(t[i+1]=='"'){cur+='"';i++}else q=false}else cur+=c}else if(c=='"')q=true;else if(c==d){row.push(cur);cur=''}else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;row.push(cur);cur='';if(row.some(x=>x.trim()))rows.push(row);row=[]}else cur+=c}
 row.push(cur);if(row.some(x=>x.trim()))rows.push(row);
 const h=(rows.shift()||[]).map(x=>x.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z_]/g,''));
 return rows.map(r=>Object.fromEntries(h.map((k,i)=>[k,(r[i]||'').trim().replace(/^'(?=[=+\-@])/,'')])))}
async function pedirArchivo(inp){const f=inp.files[0];inp.value='';if(!f)return null;const b=await f.arrayBuffer();let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){t=new TextDecoder('windows-1252').decode(b)}return csvParse(t)}

/* Confirmación en vivo cuando GitHub Pages publica data/*.json */
let pubT=null;
function limpiarPub(){if(pubT){clearInterval(pubT);pubT=null}const b=$('#pstat');if(b)b.innerHTML=''}
function pubBanner(cls,txt,acc){const b=$('#pstat');if(!b)return;
 b.innerHTML='<div class="pub-bar'+(cls?' '+cls:'')+'" role="status" aria-live="polite"><span>'+esc(txt)+'</span><span class="row">'+(acc||'')+'<button type="button" class="dlg-x" id="pubX" aria-label="Cerrar aviso" style="width:30px;height:30px;font-size:1.1rem">&times;</button></span></div>';
 const x=$('#pubX');if(x)x.onclick=limpiarPub}
function esperarPub(archivo,ts,sec,etq){
 limpiarPub();const ini=Date.now();
 const aplicarLive=d=>{if(!d)return;
  if(archivo=='data/locales.json'){LOC=(d.locales||[]).filter(l=>l.activo!==false);CATS=[...new Set([...(d.categorias||[]),...LOC.map(l=>l.categoria).filter(Boolean)])];renderClub()}
  else if(archivo=='data/noticias.json'){NOT=(d.noticias||[]).filter(x=>x.activo!==false);renderNot()}};
 const listo=()=>{limpiarPub();pubBanner('ok','¡Listo! Los cambios ya están visibles en la página pública.','<button type="button" class="btn" id="pubVer">Ver en '+esc(etq)+'</button>');
  const v=$('#pubVer');if(v)v.onclick=()=>{limpiarPub();show(sec,1)}};
 const revisar=async()=>{const seg=Math.round((Date.now()-ini)/1000);
  try{const r=await fetch(archivo,{cache:'no-cache'});if(r.ok){const d=await r.json();if(d&&d.actualizado&&d.actualizado>=ts){aplicarLive(d);return listo()}}}catch(e){}
  if(seg>=180){limpiarPub();pubBanner('warn','Los cambios se guardaron, pero GitHub Pages está demorando más de lo habitual.','<button type="button" class="btn sec" id="pubRe">Comprobar ahora</button>');
   const br=$('#pubRe');if(br)br.onclick=()=>esperarPub(archivo,ts,sec,etq);return}
  pubBanner('','Cambios guardados. Esperando que la página pública se actualice… ('+seg+' s)')};
 pubBanner('','Cambios guardados. Esperando que la página pública se actualice…');
 pubT=setInterval(revisar,5000);setTimeout(revisar,2500)}

/* Ingreso y estructura de pestañas (se entra solo con la dirección ...#acceso) */
const loginForm=e=>'<h1>Ingresar</h1><p class="sub">Acceso solo para usuarios autorizados.</p><form class="card" id="lg" style="max-width:420px"><label>Correo electrónico<input name="email" type="email" required autocomplete="username"></label><br><label>Contraseña<span class="pw-wrap"><input name="password" id="lgp" type="password" required autocomplete="current-password"><button type="button" class="pw-eye" id="lgEye" aria-label="Mostrar contraseña" aria-pressed="false">Ver</button></span></label><p class="row" style="margin-top:16px"><button class="btn" id="lgb">Ingresar</button><a href="./" id="lgBack" class="sm">Volver al sitio</a></p><p class="sm" style="margin:12px 0 0">¿Olvidaste tu clave? Pedí el restablecimiento al administrador del centro.</p><div class="msg err" id="lgm" role="alert" aria-live="polite">'+esc(e||'')+'</div></form>';
async function panel(){const p=$('#panel');
 const lg=e=>{navPanel();p.innerHTML=loginForm(e);
  const eye=$('#lgEye'),pw=$('#lgp'),bk=$('#lgBack');
  if(eye&&pw)eye.onclick=()=>{const v=pw.type=='password';pw.type=v?'text':'password';eye.textContent=v?'Ocultar':'Ver';eye.setAttribute('aria-pressed',String(v));eye.setAttribute('aria-label',v?'Ocultar contraseña':'Mostrar contraseña')};
  if(bk)bk.onclick=ev=>{ev.preventDefault();irInicio()};
  $('#lg').onsubmit=async ev=>{ev.preventDefault();const b=$('#lgb'),m=$('#lgm');b.disabled=true;m.className='msg';m.textContent='Ingresando…';try{const j=await api('/login',Object.fromEntries(new FormData(ev.target)));TK=j.token;sessionStorage.setItem('tk',TK);localStorage.setItem('noTrack','1');panel()}catch(er){m.className='msg err';m.textContent=er.message;b.disabled=false}}};
 if(!TK)return lg();
 try{ME=await api('/me')}catch(e){return lg(e.message)}
 localStorage.setItem('noTrack','1');
 navPanel();
 p.innerHTML='<div class="row"><h1 style="flex:1">'+esc(TIPO[ME.tipo]||'Panel')+'</h1><span class="sm">'+esc(ME.email)+'</span><button class="btn sec" id="out">Salir</button></div><div id="pstat"></div><div id="pc"><p class="sm">Cargando panel…</p></div>';
 $('#out').onclick=()=>{limpiarPub();TK='';ME=null;sessionStorage.removeItem('tk');navPanel();irInicio()};
 try{await cargarPanelMods()}catch(e){$('#pc').innerHTML='<p class="msg err">'+esc(e.message)+'</p>';return}
 adminUI()}
/* Para sumar una pestaña nueva: crear su función en un archivo de js/panel/ y agregarla en T (con su permiso) y en F. */
function adminUI(){const P=ME.perms,adm=ME.role=='admin';
 const T=[P.aprobar&&['pend','Pendientes'],P.locales=='all'&&['locs','Locales'],P.locales=='own'&&['mio','Mi local'],P.noticias&&['nots','Noticias'],adm&&['users','Usuarios'],P.socios&&['socios','Socios'],P.cursos&&['curs','Visitas y/o cursos'],P.prestamos&&['prest','Préstamos'],P.becas&&['bec','Becas de fotocopias'],P.analitica&&['est','Estadísticas'],P.auditoria&&['aud','Auditoría'],P.auditoria&&['acept','Aceptaciones de términos']].filter(Boolean);
 if(!T.length){$('#pc').innerHTML='<p class="msg err">Tu usuario todavía no tiene permisos asignados. Avisale al administrador.</p>';return}
 $('#pc').innerHTML='<div class="tabs">'+T.map(t=>'<button data-s="'+t[0]+'">'+t[1]+'</button>').join('')+'</div><div id="sc"></div>';
 const F={pend,locs,mio,nots,users,socios,curs,prest,bec,est,aud,acept};
 const go=s=>{document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.s==s));$('#sc').innerHTML='<p class="sm">Cargando…</p>';Promise.resolve().then(()=>F[s]()).catch(e=>{$('#sc').innerHTML='<p class="msg err">'+esc(e.message)+'</p>'})};
 document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>go(b.dataset.s));go(T[0][0])}
