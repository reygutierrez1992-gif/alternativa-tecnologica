/* UTILIDADES compartidas (público y panel) */
const $=s=>document.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const I=(n,c)=>'<svg class="ic'+(c?' '+c:'')+'" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
const money=n=>'$'+Number(n).toLocaleString('es-AR'),hoy=new Date(Date.now()-3*3600e3).toISOString().slice(0,10),fdate=d=>String(d||'').slice(0,10).split('-').reverse().join('/');
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const img=(u,a)=>u?'<img src="'+esc(u)+'" alt="'+esc(a)+'" loading="lazy" decoding="async">':'<div class="ph">Imagen próximamente</div>';
const fld=(lb,n,v,x)=>'<label>'+lb+'<input name="'+n+'" value="'+esc(v)+'" '+(x||'')+'></label>';
const msgE=(m,e)=>{m.className='msg err';m.textContent=e.message};
const okMsg=(m,t)=>{m.className='msg ok';m.textContent=t};
const carrOpts=()=>'<option value="">Elegí tu carrera</option>'+CARR.map(c=>'<option>'+esc(c)+'</option>').join('');
const acepto='<label class="chk"><input type="checkbox" name="acepto" required><span>Acepto los <a href="#" data-tyc>términos, la privacidad y el tratamiento de mis datos</a> (versión '+TYC_VERSION+'): se usarán con fines estadísticos y de gestión interna de AT, y quedará registrado cuándo acepté.</span></label>';
