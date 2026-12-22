'use strict';
const el=id=>document.getElementById(id);
const steps=[
 ['Missed call',['Inquiry','Roof repair'],['Office','Springfield'],['Owner','Unassigned'],['Next step','Return the call'],'Assign to Jordan'],
 ['Jordan’s work',['Up next','Call the homeowner'],['Inquiry','Roof repair'],['At first contact','Source unknown'],['Status','Assigned'],'Record a neighbor referral'],
 ['Call history',['At first contact','Source unknown'],['Homeowner said','A neighbor referred me'],['Entered later','Referral'],['Original record','Preserved'],'Arrange a visit'],
 ['Appointment',['Project','Roof repair'],['Owner','Jordan'],['Visit','Scheduled'],['Next step','Confirm the work'],'Mark the job signed'],
 ['Signed job',['Project','Roof repair'],['Status','Signed'],['Owner','Jordan'],['History','First call and appointment'],'Link a repeat call'],
 ['One signed job',['Project','Roof repair'],['Repeat call','Linked to the same job'],['Original source','Unknown'],['Later source','Neighbor referral'],'Try again']
];
let current=0;
function update(index){
 current=index%steps.length;
 const row=steps[current];
 el('appTitle').textContent=row[0];el('advance').textContent=row.at(-1);
 el('rows').replaceChildren(...row.slice(1,-1).map(([k,v])=>{
  const b=document.createElement('div'),label=document.createElement('small');
  label.textContent=k;b.append(label,v);return b;
 }));
}
update(0);
el('advance').onclick=()=>update(current+1);
el('restart').onclick=()=>update(0);
const movie=el('movie'),cinema=el('cinema'),statusLine=el('status');
const base='film/stream/',manifest=base+'film.m3u8';
const mime='video/mp4; codecs="avc1.64001f, mp4a.40.2"';
let media,buffer,pieces=[],target=0,loading=false,active=0,controller,url;
const message=t=>statusLine.textContent=t;
const fail=()=>message('Playback was interrupted. Close the player and reopen this chapter to retry.');
const inside=t=>{for(let i=0;i<movie.buffered.length;i++)if(movie.buffered.start(i)<=t+.04&&t<movie.buffered.end(i)-.08)return true;return false};
async function response(name){
 const r=await fetch(base+name,{signal:controller.signal});
 if(!r.ok)throw Error('Stream '+r.status);return r;
}
function append(bytes){
 return new Promise((ok,bad)=>{
   buffer.addEventListener('updateend',ok,{once:true});
   buffer.addEventListener('error',bad,{once:true});
   buffer.appendBuffer(bytes)
 });
}
async function pump(){
 if(!buffer||buffer.updating||loading||media?.readyState!=='open'||!cinema.open)return;
 const t=movie.currentTime;
 const next=pieces.find(p=>p.end>t+.08&&p.start<t+42&&!p.done);
 if(!next)return;
 const id=active;loading=true;
 try{
  const bytes=await (await response(next.name)).arrayBuffer();
  if(active!==id)return;
  await append(bytes);
  if(active!==id)return;
  next.done=true;
  if(pieces.every(p=>p.done))media.endOfStream();
 }catch(err){if(active===id&&err.name!=='AbortError')fail();return}
 finally{if(active===id)loading=false}
 if(id===active)pump();
}
async function init(id){
 try{
  const [playlist,initPart]=await Promise.all([response('film.m3u8').then(r=>r.text()),response('start.mp4').then(r=>r.arrayBuffer())]);
  if(active!==id)return;
  let clock=0;
  pieces=Array.from(playlist.matchAll(/#EXTINF:([\d.]+),[^\n]*\n(ch\d+\.m4s)/g),m=>{
   const start=clock;clock+=Number(m[1]);return {start,end:clock,name:m[2],done:false}
  });
  if(!pieces.length)throw Error('No chapters');
  buffer=media.addSourceBuffer(mime);
  media.duration=clock;
  await append(initPart);
  if(active!==id)return;
  movie.currentTime=target;
  pump();
 }catch(e){if(active===id&&e.name!=='AbortError')fail()}
}
function openMovie(at){
 target=at;active++;const id=active;
 cinema.showModal();message('Loading film…');controller=new AbortController();
 if(movie.canPlayType('application/vnd.apple.mpegurl')||!window.MediaSource||!MediaSource.isTypeSupported(mime)){
  movie.src=manifest;
  movie.addEventListener('loadedmetadata',()=>{if(id===active)movie.currentTime=target},{once:true});
 }else{
  media=new MediaSource();media.addEventListener('sourceopen',()=>init(id),{once:true});
  url=URL.createObjectURL(media);movie.src=url;
 }
 movie.play().catch(e=>{if(id===active&&e.name==='NotAllowedError')message('Press play to begin.')});
}
movie.addEventListener('playing',()=>message(''));
movie.addEventListener('canplay',()=>message(''));
movie.addEventListener('error',()=>{if(cinema.open)fail()});
movie.addEventListener('timeupdate',pump);
movie.addEventListener('seeking',()=>{
 if(buffer){pieces.forEach(p=>{if(!inside((p.start+p.end)/2))p.done=false});pump()}
});
document.querySelectorAll('[data-play]').forEach(b=>b.addEventListener('click',()=>openMovie(Number(b.dataset.play))));
el('close').onclick=()=>cinema.close();
el('try').onclick=()=>cinema.close();
cinema.addEventListener('close',()=>{
 active++;controller?.abort();movie.pause();movie.removeAttribute('src');movie.load();
 if(url)URL.revokeObjectURL(url);
 url=null;media=null;buffer=null;pieces=[];loading=false;message('')
});
if(location.hash==='#watch')openMovie(0);

