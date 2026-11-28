/* GENERADOR DE QR (modo byte, corrección L, versiones 1-20). Sin librerías externas. */
const QR=(()=>{
const ECC=[-1,7,10,15,20,26,18,20,24,30,18,20,24,26,30,22,24,28,30,28,28],NB=[-1,1,1,1,1,1,2,2,2,2,4,4,4,4,4,6,6,6,6,7,8];
const raw=v=>{let r=(16*v+128)*v+64;if(v>=2){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>=7)r-=36}return r};
const dcw=v=>Math.floor(raw(v)/8)-ECC[v]*NB[v];
const mul=(x,y)=>{let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x}return z};
const rsGen=d=>{const r=Array(d).fill(0);r[d-1]=1;let t=1;for(let i=0;i<d;i++){for(let j=0;j<d;j++){r[j]=mul(r[j],t);if(j+1<d)r[j]^=r[j+1]}t=mul(t,2)}return r};
const rsRem=(data,g)=>{const r=g.map(()=>0);for(const b of data){const f=b^r.shift();r.push(0);g.forEach((c,i)=>r[i]^=mul(c,f))}return r};
function matrix(text){
 const by=[...new TextEncoder().encode(text)];let v=1;
 for(;v<=20;v++)if(4+(v<10?8:16)+by.length*8<=dcw(v)*8)break;
 if(v>20)throw new Error('QR demasiado largo');
 const bits=[],put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push((x>>>i)&1)};
 put(4,4);put(by.length,v<10?8:16);by.forEach(b=>put(b,8));
 const cap=dcw(v)*8;put(0,Math.min(4,cap-bits.length));put(0,(8-bits.length%8)%8);for(let p=0xEC;bits.length<cap;p^=0xEC^0x11)put(p,8);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(parseInt(bits.slice(i,i+8).join(''),2));
 const nb=NB[v],ec=ECC[v],rw=Math.floor(raw(v)/8),ns=nb-rw%nb,sl=Math.floor(rw/nb),g=rsGen(ec),bl=[];let k=0;
 for(let i=0;i<nb;i++){const d=data.slice(k,k+sl-ec+(i<ns?0:1));k+=d.length;const e=rsRem(d,g);if(i<ns)d.push(0);bl.push(d.concat(e))}
 const cw=[];for(let i=0;i<bl[0].length;i++)bl.forEach((b,j)=>{if(i!=sl-ec||j>=ns)cw.push(b[i])});
 const n=v*4+17,m=Array.from({length:n},()=>Array(n).fill(false)),fn=Array.from({length:n},()=>Array(n).fill(false)),set=(x,y,d)=>{m[y][x]=d;fn[y][x]=true};
 for(let i=0;i<n;i++){set(6,i,i%2==0);set(i,6,i%2==0)}
 const fin=(cx,cy)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<n&&y>=0&&y<n)set(x,y,d!=2&&d!=4)}};
 fin(3,3);fin(n-4,3);fin(3,n-4);
 let al=[];if(v>1){const na=Math.floor(v/7)+2,st=Math.ceil((v*4+4)/(na*2-2))*2;al=[6];for(let p=n-7;al.length<na;p-=st)al.splice(1,0,p)}
 al.forEach((a,i)=>al.forEach((b,j)=>{if(!((i==0&&j==0)||(i==0&&j==al.length-1)||(i==al.length-1&&j==0)))for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(a+dx,b+dy,Math.max(Math.abs(dx),Math.abs(dy))!=1)}));
 const fmt=mask=>{const dt=(1<<3)|mask;let r=dt;for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537);const b=((dt<<10)|r)^0x5412,bt=i=>((b>>>i)&1)!=0;
  for(let i=0;i<=5;i++)set(8,i,bt(i));set(8,7,bt(6));set(8,8,bt(7));set(7,8,bt(8));for(let i=9;i<15;i++)set(14-i,8,bt(i));
  for(let i=0;i<8;i++)set(n-1-i,8,bt(i));for(let i=8;i<15;i++)set(8,n-15+i,bt(i));set(8,n-8,true)};
 fmt(0);
 if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);const b=(v<<12)|r;for(let i=0;i<18;i++){const t=((b>>>i)&1)!=0,a=n-11+i%3,c=Math.floor(i/3);set(a,c,t);set(c,a,t)}}
 let i=0;for(let r=n-1;r>=1;r-=2){if(r==6)r=5;for(let vt=0;vt<n;vt++)for(let j=0;j<2;j++){const x=r-j,y=((r+1)&2)==0?n-1-vt:vt;if(!fn[y][x]&&i<cw.length*8){m[y][x]=((cw[i>>>3]>>>(7-(i&7)))&1)!=0;i++}}}
 const MK=[(x,y)=>(x+y)%2==0,(x,y)=>y%2==0,(x,y)=>x%3==0,(x,y)=>(x+y)%3==0,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2==0,(x,y)=>x*y%2+x*y%3==0,(x,y)=>(x*y%2+x*y%3)%2==0,(x,y)=>((x+y)%2+x*y%3)%2==0];
 const ap=t=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!fn[y][x]&&MK[t](x,y))m[y][x]=!m[y][x]};
 const pen=()=>{let r=0,dark=0;
  for(let y=0;y<n;y++)for(const hz of[1,0]){let run=1;for(let x=1;x<=n;x++){const a=hz?m[y][x]:m[x]&&m[x][y],b=hz?m[y][x-1]:m[x-1][y];if(x<n&&a===b)run++;else{if(run>=5)r+=run-2;run=1}}}
  for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){const c=m[y][x];if(c===m[y][x+1]&&c===m[y+1][x]&&c===m[y+1][x+1])r+=3}
  m.forEach(row=>row.forEach(c=>{if(c)dark++}));r+=Math.floor(Math.abs(dark*20-n*n*10)/(n*n))*10;return r};
 let best=0,bp=1e9;for(let t=0;t<8;t++){ap(t);fmt(t);const p=pen();if(p<bp){bp=p;best=t}ap(t)}
 ap(best);fmt(best);return m}
function svg(text){const m=matrix(text),q=4,n=m.length;let d='';m.forEach((row,y)=>row.forEach((c,x)=>{if(c)d+='M'+(x+q)+' '+(y+q)+'h1v1h-1z'}));
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(n+2*q)+' '+(n+2*q)+'" shape-rendering="crispEdges" role="img" aria-label="Código QR de tu credencial"><rect width="100%" height="100%" fill="#fff"/><path d="'+d+'" fill="#1c2a52"/></svg>'}
return{matrix,svg}})();
