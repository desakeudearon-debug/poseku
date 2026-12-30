const $=id=>document.getElementById(id);
let db=null,mem={},name=null,data=null,cur='all',picking=false,sel=new Set(),idx=0;

const ready=new Promise(done=>{try{const r=indexedDB.open('poseku',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('kv');
  r.onsuccess=()=>{db=r.result;done()};r.onerror=()=>done()}catch(e){done()}});
const req=(mode,fn)=>new Promise((ok,no)=>{const t=db.transaction('kv',mode),r=fn(t.objectStore('kv'));t.oncomplete=()=>ok(r.result);t.onabort=t.onerror=()=>no(t.error)});
const get=async k=>db?req('readonly',s=>s.get(k)):mem[k];
const put=async(k,v)=>{if(db)await req('readwrite',s=>s.put(v,k));else mem[k]=v};
async function save(){try{await put('data:'+name,data)}catch(e){$('info').textContent='Gagal menyimpan. Penyimpanan browser mungkin penuh.'}}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
async function hash(s){if(!crypto.subtle)return s;const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}

$('login').onsubmit=async e=>{e.preventDefault();await ready;
  const u=$('user').value.trim().toLowerCase();if(!u)return;
  const h=await hash(u+':'+$('pass').value),old=await get('user:'+u);
  if(old&&old!==h){$('msg').textContent='Kata sandi salah. Coba lagi.';return}
  if(!old)await put('user:'+u,h);
  await enter(u)};
async function enter(u){name=u;data=await get('data:'+u)||{folders:[],images:[]};
  try{localStorage.setItem('poseku-user',u)}catch(e){}
  cur='all';picking=false;sel.clear();$('pass').value='';$('msg').textContent='';
  $('login').hidden=true;$('app').hidden=false;$('warn').hidden=!!db;$('who').textContent=u;$('face').src=data.photo||FACE;render()}
const FACE=$('face').src;
function logout(){try{localStorage.removeItem('poseku-user')}catch(e){}
  name=data=null;$('grid').textContent='';$('app').hidden=true;$('login').hidden=false}
$('me').onclick=$('who').onclick=()=>{$('acc').returnValue='';$('acc').showModal()};
$('acc').onclose=()=>{const v=$('acc').returnValue;if(v==='keluar')logout();if(v==='foto')$('file2').click()};
$('file2').onchange=async()=>{const f=$('file2').files[0];if(!f)return;try{data.photo=await shrink(f);$('face').src=data.photo;await save()}catch(e){$('info').textContent='Foto tidak bisa dibaca. Gunakan JPG atau PNG.'}$('file2').value=''};
ready.then(async()=>{let u;try{u=localStorage.getItem('poseku-user')}catch(e){}if(u&&db&&await get('user:'+u))enter(u)});

const shown=()=>data.images.filter(i=>cur==='all'||i.f===cur);
function el(tag,props){return Object.assign(document.createElement(tag),props)}
function render(){
  $('folders').textContent='';
  [{id:'all',n:'Semua'},...data.folders].forEach(f=>{
    const c=data.images.filter(i=>f.id==='all'||i.f===f.id).length;
    const b=el('button',{type:'button',textContent:f.n+' ('+c+')',onclick:()=>{cur=f.id;sel.clear();render()}});
    b.setAttribute('aria-pressed',cur===f.id);$('folders').append(b)});
  $('fmenu').hidden=cur==='all';
  const list=shown();$('grid').textContent='';
  list.forEach((im,n)=>{const b=el('button',{type:'button',className:sel.has(im.id)?'sel':'',onclick:()=>{
      if(picking){sel.has(im.id)?sel.delete(im.id):sel.add(im.id);render()}else show(n)}});
    b.setAttribute('aria-label',(picking?'Pilih ':'Buka ')+'pose '+(n+1));b.setAttribute('aria-pressed',sel.has(im.id));
    b.append(el('img',{src:im.src,alt:''}));$('grid').append(b)});
  $('info').textContent=picking?sel.size+' gambar dipilih':'';
  $('pick').hidden=!list.length;
  $('pick').textContent=picking?'Selesai':'Pilih';
  $('bar').hidden=!picking;$('up').hidden=picking;
  $('move').disabled=$('del').disabled=!sel.size;$('swap').disabled=sel.size!==1;
}
$('pick').onclick=()=>{picking=!picking;sel.clear();render()};
$('all').onclick=()=>{shown().forEach(i=>sel.add(i.id));render()};

async function shrink(file){const url=URL.createObjectURL(file);
  try{const img=new Image();img.src=url;await img.decode();
    const k=Math.min(1,1600/Math.max(img.width,img.height)),c=el('canvas',{width:Math.round(img.width*k),height:Math.round(img.height*k)});
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',.85)}finally{URL.revokeObjectURL(url)}}
async function addFiles(input,replaceId){let bad=0;
  for(const f of [...input.files]){try{const src=await shrink(f);
      if(replaceId){const t=data.images.find(i=>i.id===replaceId);if(t)t.src=src}
      else data.images.push({id:uid(),src,f:cur==='all'?null:cur})}catch(e){bad++}}
  input.value='';sel.clear();render();await save();
  if(bad)$('info').textContent=bad+' file tidak bisa dibaca. Gunakan JPG atau PNG.'}
$('up').onclick=()=>$('file').click();
$('file').onchange=()=>addFiles($('file'));
$('swap').onclick=()=>$('file1').click();
$('file1').onchange=()=>addFiles($('file1'),[...sel][0]);

function ask(title,{value=null,options=null}={}){return new Promise(ok=>{
  const d=$('dlg'),s=$('ds'),i=$('di');$('dt').textContent=title;
  s.hidden=!options;s.textContent='';
  if(options){options.forEach(f=>s.append(new Option(f.n,f.id)));s.append(new Option('+ Folder baru','new'))}
  const sync=()=>{i.hidden=options?s.value!=='new':value===null;i.required=!i.hidden};
  i.value=value||'';s.onchange=sync;sync();d.returnValue='';
  d.onclose=()=>ok(d.returnValue==='ok'?{id:s.value,n:i.value.trim()}:null);d.showModal()})}
function addFolder(n){const f={id:uid(),n};data.folders.push(f);return f}
$('newf').onclick=async()=>{const r=await ask('Folder baru',{value:''});if(!r||!r.n)return;cur=addFolder(r.n).id;sel.clear();render();save()};
async function renameFolder(){const f=data.folders.find(x=>x.id===cur),r=await ask('Ubah nama folder',{value:f.n});if(!r||!r.n)return;f.n=r.n;render();save()}
async function deleteFolder(){if(!await ask('Hapus folder ini? Gambarnya tetap ada di "Semua".'))return;
  data.images.forEach(i=>{if(i.f===cur)i.f=null});data.folders=data.folders.filter(f=>f.id!==cur);cur='all';sel.clear();render();save()}
$('fmenu').onclick=()=>{$('fdlg').returnValue='';$('fdlg').showModal()};
$('fdlg').onclose=()=>{const v=$('fdlg').returnValue;if(v==='ren')renameFolder();if(v==='del')deleteFolder()};
$('move').onclick=async()=>{const r=await ask('Pindahkan '+sel.size+' gambar ke',{options:data.folders});if(!r)return;
  let id=r.id;if(id==='new'){if(!r.n)return;id=addFolder(r.n).id}
  data.images.forEach(i=>{if(sel.has(i.id))i.f=id});cur=id;picking=false;sel.clear();render();save()};
$('del').onclick=async()=>{if(!await ask('Hapus '+sel.size+' gambar?'))return;
  data.images=data.images.filter(i=>!sel.has(i.id));sel.clear();render();save()};

function show(n){const l=shown();if(!l.length)return;idx=(n+l.length)%l.length;$('big').src=l[idx].src;$('view').hidden=false}
$('prev').onclick=()=>show(idx-1);$('next').onclick=()=>show(idx+1);$('close').onclick=()=>$('view').hidden=true;
let sx=0;$('big').ontouchstart=e=>sx=e.touches[0].clientX;
$('big').ontouchend=e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>50)show(idx+(d<0?1:-1))};
addEventListener('keydown',e=>{if($('view').hidden)return;if(e.key==='ArrowLeft')show(idx-1);if(e.key==='ArrowRight')show(idx+1);if(e.key==='Escape')$('view').hidden=true});

// Tombol kembali Android: tutup lapisan yang terbuka dulu, baru keluar aplikasi
const AppPlugin=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;
if(AppPlugin)AppPlugin.addListener('backButton',()=>{
  const d=document.querySelector('dialog[open]');
  if(d){d.returnValue='';d.close()}
  else if(!$('view').hidden)$('view').hidden=true;
  else if(picking){picking=false;sel.clear();render()}
  else AppPlugin.exitApp();
});
