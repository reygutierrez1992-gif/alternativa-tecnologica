/* ARRANQUE: se ejecuta al final, cuando todos los demás archivos ya cargaron. */
bajaInit();navPanel();cargarCursos();cargarPrest();
const h0=location.hash.slice(1);
if(h0.startsWith('v='))verif(h0.slice(2));else show(h0=='contacto'?'becas':h0=='acceso'?'panel':(h0||'becas'));
iniciarVisitas();
addEventListener('load',()=>{if(h0=='contacto')$('#contacto').scrollIntoView();else scrollTo({top:0,behavior:'instant'})});
