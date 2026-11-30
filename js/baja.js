/* DARME DE BAJA: formularios públicos para eliminar datos propios. */
function bajaInit(){
 $('#fbs').onsubmit=async ev=>{ev.preventDefault();const m=$('#fbsm'),b=ev.target.querySelector('button');m.className='msg';if(!confirm('¿Eliminar tu credencial y tus datos de socio? No se puede deshacer.'))return;b.disabled=true;m.textContent='Procesando…';
  try{const j=await api('/socio/login',Object.fromEntries(new FormData(ev.target)),''),r=await api('/socio/baja',{},j.token);SOC='';localStorage.removeItem('soc');okMsg(m,'Listo: eliminamos tu credencial y tus datos de socio.');ev.target.reset()}catch(e){msgE(m,e)}finally{b.disabled=false}};
 $('#fbi').onsubmit=async ev=>{ev.preventDefault();const m=$('#fbim'),b=ev.target.querySelector('button');m.className='msg';if(!confirm('¿Eliminar tus datos de inscripciones y préstamos? No se puede deshacer.'))return;b.disabled=true;m.textContent='Procesando…';
  try{const r=await api('/baja',Object.fromEntries(new FormData(ev.target)),'');const n=r.inscripciones+r.prestamos;
   if(r.sinDevolver){m.className='msg err';m.textContent='Tenés un material sin devolver: devolvelo y después podés eliminar ese pedido.'+(n?' Ya eliminamos el resto ('+n+').':'')}
   else if(!n){m.className='msg err';m.textContent='No encontramos datos con esa combinación de legajo, DNI y mail.'}else{okMsg(m,'Listo: eliminamos '+n+' registro'+(n>1?'s':'')+'.');ev.target.reset()}}catch(e){msgE(m,e)}finally{b.disabled=false}}}
