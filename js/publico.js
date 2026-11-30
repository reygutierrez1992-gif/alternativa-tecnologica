/* PÚBLICO: Becas (botón), Club (locales con descuentos) y Novedades. Los datos salen de data/*.json */
let LOC=[],CATS=[],NOT=[],cat='',clListo=false;
const IC={'Gastronomía':'utensils','Librería':'book','Tecnología':'cpu','Salud y gimnasio':'heart','Otro':'spark'},cico=c=>I(IC[c]||'tag');
$('#bBtn').innerHTML=CFG.FORM_URL?'<a class="btn" href="'+esc(CFG.FORM_URL)+'" target="_blank" rel="noopener" data-clic="inscribirme">Inscribirme ahora'+I('arrow')+'</a>':'<span class="sm">El formulario se habilita próximamente.</span>';
if(CFG.FORM_URL)$('#hForm').href=CFG.FORM_URL;else $('#hForm').hidden=true;$('#hClub').onclick=()=>show('club',1);

function card(l){const vig=!l.vigenteHasta||l.vigenteHasta>=hoy,venc=Boolean(l.vigenteHasta&&!vig),hayPromo=Boolean(l.descuento||(l.menu||[]).some(x=>x.d));
 const it=(l.menu||[]).map(x=>{const d=vig?x.d:0,f=Math.round(d?x.p*(1-d/100):x.p);return '<li'+(x.a?'':' class="out"')+'><span>'+esc(x.n)+(x.a?'':' (agotado)')+'</span><span>'+(x.p?(d?'<s>'+money(x.p)+'</s><b>'+money(f)+'</b><span class="tag">-'+d+'%</span>':'<b>'+money(x.p)+'</b>'):'')+'</span></li>'}).join('');
 const meta=[[l.horario,'clock'],[l.direccion,'pin'],[l.telefono,'phone']].filter(m=>m[0]).map(m=>'<span>'+I(m[1])+esc(m[0])+'</span>').join('');
 const valTxt=l.vigenteHasta?(l.vigenteHasta==hoy?'Válido solo hasta hoy ('+fdate(l.vigenteHasta)+')':'Válido hasta '+fdate(l.vigenteHasta)):'';
 const promoHtml=vig?(l.descuento?'<div class="offer">'+I('tag')+esc(l.descuento)+'</div>':''):(hayPromo?'<div class="offer exp">'+I('clock')+'Promoción vencida · finalizó el '+fdate(l.vigenteHasta)+'</div>':'');
 const condHtml=vig&&l.descuento&&(l.condiciones||valTxt)?'<div class="sm">'+[l.condiciones,valTxt].filter(Boolean).map(esc).join(' · ')+'</div>':(venc&&hayPromo?'<div class="sm">Esta promoción ya no está vigente. Consultá en el local por beneficios actuales.</div>':'');
 return '<article class="local"><div class="im">'+img(l.imagen,l.imagenAlt||'Foto de '+l.nombre)+'</div><div class="b"><div><h3>'+esc(l.nombre)+'</h3><span class="cat">'+cico(l.categoria)+esc(l.categoria)+'</span></div>'
  +promoHtml+(l.descripcion?'<p style="margin:0">'+esc(l.descripcion)+'</p>':'')
  +condHtml
  +(it?'<ul class="menu">'+it+'</ul>':'')+(l.novedades?'<div class="pre sm" style="color:var(--ink)">'+esc(l.novedades)+'</div>':'')+(meta?'<div class="meta">'+meta+'</div>':'')+'</div></article>'}

function renderClub(){const q=norm($('#q').value);
 $('#chips').innerHTML=['Todas',...CATS].map(c=>'<button class="chip'+((c=='Todas'?'':c)==cat?' on':'')+'" data-c="'+esc(c=='Todas'?'':c)+'">'+(c=='Todas'?I('grid'):cico(c))+esc(c)+'</button>').join('');
 $('#chips').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{cat=b.dataset.c;renderClub()});
 const hay=l=>{const vig=!l.vigenteHasta||l.vigenteHasta>=hoy;return norm([l.nombre,l.categoria,l.descripcion,vig?l.descuento:'',(l.menu||[]).map(x=>x.n).join(' ')].join(' ')).includes(q)};
 let h='',total=0;(cat?[cat]:CATS).forEach(c=>{const ls=LOC.filter(l=>l.categoria==c&&hay(l));total+=ls.length;
  if(ls.length)h+='<h2>'+cico(c)+esc(c)+'</h2><div class="cards">'+ls.map(card).join('')+'</div>';else if(!q)h+='<h2>'+cico(c)+esc(c)+'</h2><div class="vacio">Próximamente: locales de esta categoría.</div>'});
 $('#cl').classList.toggle('enter',!clListo);clListo=true;
 $('#cl').innerHTML=h+(q&&!total?'<p>No encontramos resultados para “'+esc($('#q').value)+'”.</p>':'')}
$('#q').oninput=renderClub;

function renderNot(){
 $('#ns').innerHTML=NOT.length?NOT.map(n=>'<article class="nitem'+(n.imagen?'':' noimg')+'">'+(n.imagen?'<div class="im">'+img(n.imagen,n.imagenAlt||'Imagen de la noticia: '+n.titulo)+'</div>':'')+'<div><time>'+fdate(n.fecha)+'</time>'+(n.importante?'<span class="flag">Importante</span>':'')+'<h3 style="margin:6px 0 8px">'+esc(n.titulo)+'</h3><div class="pre">'+esc(n.contenido||n.texto)+'</div></div></article>').join(''):'<div class="vacio">Todavía no hay noticias. Pronto vas a encontrar novedades del centro de estudiantes.</div>'}

const get=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
Promise.all([get('data/locales.json'),get('data/noticias.json')]).then(([d,n])=>{LOC=((d&&d.locales)||[]).filter(l=>l.activo!==false);CATS=[...new Set([...((d&&d.categorias)||[]),...LOC.map(l=>l.categoria).filter(Boolean)])];NOT=((n&&n.noticias)||[]).filter(x=>x.activo!==false);renderClub();renderNot()});
