"use strict";
const $ = id => document.getElementById(id);
const species = ["Cattle","Egyptian buffalo","Goats","Camels","Horses","Sheep"];
const rows = [];
const audio = $("audio"), video = $("video");
let buffer, sourceName, audioURL, videoURL, generation = 0, context;
function options(el, values) { el.replaceChildren(...values.map(x => new Option(x,x))); }
options($("species"),species);
function behaviours() {
  const values = ["Eating feed","Cough","Visible breath","Background machinery","Overlapping animals","Unknown"];
  if ($("species").value !== "Horses") values.splice(1,0,"Chewing cud");
  options($("behavior"),values);
}
behaviours();
$("species").onchange = behaviours;

// Eight seconds of stereo PCM with distinct channels for bench checks.
function demo() {
  const rate = 16000, frames = 8 * rate;
  const bytes = new ArrayBuffer(44 + frames * 4), view = new DataView(bytes);
  function tag(i,s) { [...s].forEach((c,j)=>view.setUint8(i+j,c.charCodeAt(0))); }
  function u16(i,n) { view.setUint16(i,n,true); }
  function u32(i,n) { view.setUint32(i,n,true); }
  tag(0,"RIFF"); u32(4,bytes.byteLength-8); tag(8,"WAVE"); tag(12,"fmt "); u32(16,16); u16(20,1); u16(22,2);
  u32(24,rate); u32(28,rate*4); u16(32,4); u16(34,16); tag(36,"data"); u32(40,frames*4);
  for(let i=0;i<frames;i++){
    const t=i/rate, phase=t%0.8;
    for(let c=0;c<2;c++){
      const signal=.06*Math.sin(2*Math.PI*140*t)+.4*Math.exp(-12*phase)*Math.sin(2*Math.PI*(600+400*c)*t);
      view.setInt16(44+4*i+2*c,Math.round(signal*32000),true);
    }
  }
  return new Blob([bytes],{type:"audio/wav"});
}
// Radix-2 FFT on Hann-windowed samples, displayed in dB relative to full scale.
function spectrum(data,start,n) {
  const re=new Float64Array(n), im=new Float64Array(n);
  for(let i=0,j=0;i<n;i++){
    re[j]=(data[start+i]||0)*(.5-.5*Math.cos(2*Math.PI*i/(n-1)));
    let bit=n>>1;
    while(bit && (j & bit)){j^=bit;bit>>=1;} j^=bit;
  }
  for(let len=2;len<=n;len*=2){
    for(let j=0;j<len/2;j++){
      const angle=-2*Math.PI*j/len, cs=Math.cos(angle),sn=Math.sin(angle);
      for(let k=j;k<n;k+=len){
        const h=k+len/2,r=cs*re[h]-sn*im[h],m=sn*re[h]+cs*im[h];
        re[h]=re[k]-r; im[h]=im[k]-m; re[k]+=r; im[k]+=m;
      }
    }
  }
  return re.slice(0,n/2).map((r,i)=>20*Math.log10(Math.max(1e-9,4*Math.hypot(r,im[i])/n)));
}
function draw(){
  if(!buffer)return;
  const cv=$("plot"), ctx=cv.getContext("2d"), width=cv.width,height=cv.height;
  const pixels=ctx.createImageData(width,height), data=buffer.getChannelData($("channel").selectedIndex);
  const n=512, top=Math.min(6000,buffer.sampleRate/2);
  // Each column covers its own stretch of the clip and is drawn from the loudest moment in it, so a
  // short sound (a 50 ms chew or cough onset) shows even when a long clip spans many samples per column.
  const span=data.length/width;
  for(let x=0;x<width;x++){
    const s0=Math.floor(x*span), s1=Math.min(data.length,Math.max(s0+1,Math.floor((x+1)*span)));
    let peak=s0;
    for(let i=s0;i<s1;i++) if(Math.abs(data[i])>Math.abs(data[peak])) peak=i;
    const bins=spectrum(data,Math.min(Math.max(0,data.length-n),Math.max(0,peak-n/2)),n);
    for(let y=0;y<height;y++){
      const bin=Math.min(bins.length-1,Math.round(top*(1-y/(height-1))*n/buffer.sampleRate));
      const v=Math.min(1,Math.max(0,(bins[bin]+75)/75)),i=4*(x+y*width);
      pixels.data.set([8+237*v*v,29+200*v,25+65*v,255],i);
    }
  }
  ctx.putImageData(pixels,0,0);
  $("scale").textContent="0–"+(top/1000).toFixed(1)+" kHz vertically · 0–"+buffer.duration.toFixed(2)+" seconds horizontally · brighter bands carry more energy";
}
$("channel").onchange=draw;
async function loadAudio(blob,name){
  const request=++generation;
  audio.pause(); $("mark").disabled=true; $("status").textContent="Reading audio…";
  try{
    if(blob.size>64*1024*1024)throw Error("Choose an excerpt under 64 MiB.");
    context ||= new AudioContext();
    const next=await context.decodeAudioData(await blob.arrayBuffer());
    if(request!==generation)return;
    buffer=next; sourceName=name;
    if(audioURL)URL.revokeObjectURL(audioURL);
    audio.src=audioURL=URL.createObjectURL(blob);
    if(videoURL){video.pause();video.removeAttribute("src");video.load();URL.revokeObjectURL(videoURL);videoURL=null;}
    $("camera").value=""; $("offset").value=0;
    options($("channel"),Array.from({length:buffer.numberOfChannels},(_,i)=>"Channel "+(i+1)));
    $("source").textContent=name; draw(); $("status").textContent="";
  }catch(e){if(request===generation)$("status").textContent="Could not open clip. "+e.message;}
  finally{if(request===generation)$("mark").disabled=!buffer;}
}
$("clip").onchange=e=>{const f=e.target.files[0];if(f)loadAudio(f,f.name);};
function sync(){
  if(!videoURL||video.readyState<1)return;
  const t=audio.currentTime+Number($("offset").value);
  if(t<0||t>=video.duration){video.pause();video.hidden=true;video.style.visibility="hidden";return;}
  video.hidden=false;video.style.visibility="";
  if(Math.abs(video.currentTime-t)>.15)video.currentTime=t;
  if(!audio.paused && video.paused)video.play().catch(()=>{});
  if(audio.paused)video.pause();
}
for(const e of ["play","pause","seeked","timeupdate","ended"])audio.addEventListener(e,sync);
video.onloadedmetadata=sync; $("offset").oninput=sync;
video.onerror=()=>{if(video.getAttribute("src"))$("status").textContent="This video could not be played. Try an MP4 (H.264) file.";};
$("camera").onchange=e=>{
  const f=e.target.files[0];if(!f)return;
  if(videoURL)URL.revokeObjectURL(videoURL);
  video.src=videoURL=URL.createObjectURL(f);
};
$("mark").onclick=()=>{
  if(!buffer || !$("rh").reportValidity() || !$("temp").reportValidity() || !$("offset").reportValidity())return;
  const t=audio.currentTime.toFixed(3), animal=$("animal").value.trim()||"Unknown";
  rows.push([sourceName,t,$("species").value,animal,$("behavior").value,$("temp").value,$("rh").value,$("camera").files[0]?.name||"",videoURL?$("offset").value:""]);
  const item=document.createElement("li");
  item.textContent=[t+" s",$("species").value,animal,$("behavior").value,sourceName].join(" · ");
  $("log").prepend(item); $("download").disabled=false;
};
$("download").onclick=()=>{
  const header=["clip","seconds","species","animal","observation","air_temp_c","rh_percent","reference_video","video_offset_s"];
  const csv=[header,...rows].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"})), a=document.createElement("a");
  a.href=url;a.download="rumenmic-observations.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
};
loadAudio(demo(),"Synthetic bench signal · stereo pulse train");

