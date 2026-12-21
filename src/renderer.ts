export default function init(){
 const audio=new Audio();audio.preload='none';
 let bufferingTimer:ReturnType<typeof setTimeout>|undefined;
 const clearBuffering=()=>{clearTimeout(bufferingTimer);bufferingTimer=undefined;const s=document.querySelector('.mc-status');if(s?.textContent==='正在缓冲…'||s?.textContent==='正在加载…')s.textContent='';};
 const added=new Set<HTMLElement>();
 const originalPositions=new Map<HTMLElement,string>();
 let player:HTMLDivElement|undefined;
 let floatingPos:{x:number;y:number}|undefined;
 const clamp=(v:number,max:number)=>Math.max(8,Math.min(v,Math.max(8,max)));
 function placeFloating(){if(!player?.classList.contains('mc-floating'))return;if(floatingPos){floatingPos.x=clamp(floatingPos.x,innerWidth-player.offsetWidth-8);floatingPos.y=clamp(floatingPos.y,innerHeight-player.offsetHeight-8);player.style.left=floatingPos.x+'px';player.style.top=floatingPos.y+'px';player.style.right='auto';player.style.bottom='auto';}}
 let active:HTMLElement|undefined,activeUrl='',disposed=false,lastAction=0;
 const playIcon='<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true" style="display:block;transform:translateX(1px)"><path d="M4 2.5 13 8 4 13.5Z" fill="currentColor"/></svg>';
 const pauseIcon='<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true" style="display:block"><path d="M5 3v10M11 3v10" stroke="currentColor" stroke-width="2"/></svg>';
 const observed=new WeakSet<Element>();
 const positionButtons=()=>{for(const b of added){const p=(b.offsetParent as HTMLElement|null)??b.parentElement;const c=b.parentElement?.querySelector('canvas');if(!p||!c)continue;if(ro&&!observed.has(c)){observed.add(c);ro.observe(c);}const pr=p.getBoundingClientRect();const cr=c.getBoundingClientRect();if(!cr.width||!cr.height)continue;const sx=p.offsetWidth?pr.width/p.offsetWidth:1;const sy=p.offsetHeight?pr.height/p.offsetHeight:1;const scale=cr.width/268;b.style.left=`${(cr.right-pr.left-42*scale)/sx-p.clientLeft}px`;b.style.top=`${(cr.top-pr.top+42*scale)/sy-p.clientTop}px`;}};
 const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(positionButtons):undefined;

 const style=document.createElement('style');style.textContent=`
.mc-play{position:absolute;box-sizing:border-box;padding:0;line-height:1;transform:translate(-50%,-50%);width:26px;height:26px;border:1px solid #ffffffaa;border-radius:50%;background:#0005;color:white;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:5;font-size:11px;opacity:0;transition:opacity .15s ease;backdrop-filter:blur(3px)}
.ark-item-container:hover .mc-play,.ark-item-container:focus-within .mc-play,.mc-play:focus-visible{opacity:1}.mc-play:hover{background:#0008}.mc-play:focus-visible{outline:2px solid var(--brand_standard,#0099ff)}
.mc-player{position:relative;box-sizing:border-box;min-width:0;max-width:100%;overflow:hidden;contain:inline-size;margin:8px 0 0;padding:10px 12px;background:var(--bg_top_light,#fff);color:var(--text_primary,#222);border:1px solid var(--border_primary,#0001);border-radius:10px;font-size:12px}
.mc-player.mc-floating{position:fixed;right:20px;bottom:20px;width:280px!important;max-width:calc(100vw - 40px);margin:0;z-index:100000;box-shadow:0 6px 28px #0003;opacity:.55;transition:opacity .18s ease}.mc-floating:hover,.mc-floating:focus-within,.mc-floating.mc-dragging{opacity:1}.mc-floating .mc-title{cursor:grab;user-select:none}.mc-dragging .mc-title{cursor:grabbing}.mc-toggle{width:24px;flex-shrink:0;font-size:14px}
@keyframes mc-reveal{from{max-height:0;opacity:0;transform:translateY(-5px);padding-top:0;padding-bottom:0;margin-top:0;border-top-width:0;border-bottom-width:0}to{max-height:160px;opacity:1;transform:translateY(0);padding-top:10px;padding-bottom:10px;margin-top:8px;border-top-width:1px;border-bottom-width:1px}}
.mc-player.mc-enter{animation:mc-reveal .26s cubic-bezier(.2,.7,.2,1) both}
@media(prefers-reduced-motion:reduce){.mc-player.mc-enter{animation:none}}
.mc-row{display:flex;align-items:center;gap:8px;min-width:0;max-width:100%}.mc-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mc-player button{border:0;background:transparent;color:inherit;cursor:pointer}.mc-player input{accent-color:var(--brand_standard,#0099ff);height:3px;min-width:0}.mc-seek{flex:1;width:100%;appearance:none;-webkit-appearance:none;background:var(--fill_standard_secondary,#ddd);border-radius:3px}.mc-seek::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:8px;height:8px;border-radius:50%;background:var(--brand_standard,#0099ff)}.mc-time{font-variant-numeric:tabular-nums;color:var(--text_secondary,#888);font-size:11px}.mc-status{position:absolute;top:10px;left:12px;right:64px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;color:var(--text_secondary,#888);font-size:11px;line-height:20px;pointer-events:none}.mc-player:has(.mc-status:not(:empty)) .mc-title{visibility:hidden}.mc-status:empty{display:none}
`;document.head.append(style);
 const fmt=(n:number)=>{n=Number.isFinite(n)?Math.floor(n):0;return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;};
 const reset=()=>{for(const b of added)b.innerHTML=playIcon;};
 function music(el:HTMLElement){for(let node:any=el;node;node=node.parentElement){for(let c=node.__vueParentComponent;c;c=c.parent){const m=c.props?.msgRecord;if(m)for(const e of m.elements||[]){try{const j=JSON.parse(e.arkElement?.bytesData||'null');const t=j?.meta?.music;if(t&&/^https?:\/\//i.test(t.musicUrl||''))return {url:String(t.musicUrl),title:String(t.title||'音乐'),artist:String(t.desc||'')};}catch{}}}}}
 function sync(){if(!active)return;const b=active.querySelector<HTMLButtonElement>('.mc-play');if(b)b.innerHTML=audio.paused||audio.error?playIcon:pauseIcon;const p=player;if(!p)return;const t=p.querySelector<HTMLButtonElement>('.mc-toggle');if(t)t.textContent=audio.paused||audio.error?'▶':'Ⅱ';const r=p.querySelector<HTMLInputElement>('.mc-seek')!;r.max=String(Number.isFinite(audio.duration)?audio.duration:0);r.value=String(audio.currentTime);r.disabled=!Number.isFinite(audio.duration);p.querySelector('.mc-time')!.textContent=`${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;}
 async function play(el:HTMLElement){const m=music(el);if(!m||Date.now()-lastAction<500)return;lastAction=Date.now();
  if(activeUrl===m.url){active=el;layout();if(audio.paused)await audio.play().catch(error);else audio.pause();return;}
  clearBuffering();audio.pause();reset();document.querySelectorAll('.mc-player').forEach(e=>e.remove());active=el;activeUrl=m.url;
  const p=document.createElement('div');player=p;p.className='mc-player mc-enter';p.addEventListener('animationend',()=>p.classList.remove('mc-enter'),{once:true});
  const canvas=el.querySelector('canvas');
  p.style.width=`${canvas?.getBoundingClientRect().width || el.getBoundingClientRect().width}px`;
  const row=document.createElement('div');row.className='mc-row';const title=document.createElement('span');title.className='mc-title';title.textContent=m.title+(m.artist?' · '+m.artist:'');
  const close=document.createElement('button');close.textContent='×';close.title='停止播放';close.onclick=()=>{clearBuffering();audio.pause();audio.removeAttribute('src');audio.load();player=undefined;reset();active=undefined;activeUrl='';
    p.classList.remove('mc-enter');p.style.pointerEvents='none';
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r=p.getBoundingClientRect();
    const animation=p.animate([
      {height:r.height+'px',opacity:getComputedStyle(p).opacity,transform:'translateY(0)',marginTop:getComputedStyle(p).marginTop,paddingTop:'10px',paddingBottom:'10px',borderTopWidth:'1px',borderBottomWidth:'1px'},
      {height:'0px',opacity:0,transform:'translateY(-5px)',marginTop:'0px',paddingTop:'0px',paddingBottom:'0px',borderTopWidth:'0px',borderBottomWidth:'0px'}
    ],{duration:reduced?0:240,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'});
    animation.onfinish=()=>p.remove();};row.append(title,close);
  title.title='按住拖动悬浮播放器';
  let drag:{id:number;dx:number;dy:number}|undefined;
  title.onpointerdown=e=>{if(e.button!==0||!p.classList.contains('mc-floating'))return;e.preventDefault();const r=p.getBoundingClientRect();drag={id:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top};title.setPointerCapture(e.pointerId);p.classList.add('mc-dragging');};
  title.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;floatingPos={x:e.clientX-drag.dx,y:e.clientY-drag.dy};placeFloating();};
  const endDrag=()=>{drag=undefined;p.classList.remove('mc-dragging');};title.onpointerup=endDrag;title.onpointercancel=endDrag;title.onlostpointercapture=endDrag;
  const controls=document.createElement('div');controls.className='mc-row';controls.style.marginTop='9px';
  const seek=document.createElement('input');seek.type='range';seek.className='mc-seek';seek.min='0';seek.max='0';seek.step='0.1';seek.disabled=true;seek.setAttribute('aria-label','播放进度');seek.oninput=()=>{audio.currentTime=Number(seek.value);};
  const time=document.createElement('span');time.className='mc-time';time.textContent='0:00 / 0:00';const toggle=document.createElement('button');toggle.className='mc-toggle';toggle.textContent='▶';toggle.title='播放 / 暂停';toggle.onclick=()=>{if(audio.paused)void audio.play().catch(error);else audio.pause();};controls.append(toggle,seek,time);
  const mute=document.createElement('button');mute.textContent='♪';mute.title=audio.muted?'取消静音':'静音';mute.setAttribute('aria-label',mute.title);mute.style.cssText='font-size:16px;opacity:.65;padding:2px 5px';mute.onclick=()=>{audio.muted=!audio.muted;mute.style.opacity=audio.muted?'.3':'.65';mute.title=audio.muted?'取消静音':'静音';mute.setAttribute('aria-label',mute.title);};row.insertBefore(mute,close);
  const status=document.createElement('div');status.className='mc-status';status.textContent='';p.append(row,controls,status);el.parentElement?.append(p);
  audio.src=m.url;await audio.play().catch(error);
 }
 function error(){clearBuffering();audio.pause();if(!active)return;const status=document.querySelector('.mc-status');if(status)status.textContent='播放失败：音频地址可能已过期或服务器拒绝访问';sync();}
 audio.onerror=error;audio.ontimeupdate=sync;audio.onloadedmetadata=sync;audio.onplay=sync;audio.onpause=sync;audio.onended=sync;
 const scheduleLoading=(text:string)=>{if(bufferingTimer!==undefined)return;bufferingTimer=setTimeout(()=>{bufferingTimer=undefined;if(!activeUrl||audio.ended||audio.error||audio.readyState>=3)return;const s=document.querySelector('.mc-status');if(s)s.textContent=text;},5000);};
 audio.onloadstart=()=>scheduleLoading('正在加载…');
 audio.onwaiting=()=>scheduleLoading('正在缓冲…');
 audio.onplaying=()=>{clearBuffering();const s=document.querySelector('.mc-status');if(s)s.textContent='';};
 audio.addEventListener('pause',clearBuffering);audio.addEventListener('ended',clearBuffering);audio.addEventListener('emptied',clearBuffering);

 const click=(e:Event)=>{if(e instanceof PointerEvent&&e.button!==0)return;const b=(e.target as Element)?.closest?.('.mc-play');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const el=b.parentElement;if(el)void play(el);};
 function layout(){
  if(!player||!activeUrl)return;
  if(!active?.isConnected||music(active)?.url!==activeUrl){for(const b of added){const el=b.parentElement;if(el&&music(el)?.url===activeUrl){active=el;break;}}}
  const r=active?.isConnected?active.getBoundingClientRect():undefined;
  const visible=!!r&&r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
  const parent=visible?active!.parentElement:document.body;
  if(!parent)return;
  if(player.classList.contains('mc-floating')===visible)player.classList.toggle('mc-floating',!visible);
  if(visible){player.style.left='';player.style.top='';player.style.right='';player.style.bottom='';const c=active!.querySelector('canvas');const width=`${c?.getBoundingClientRect().width||r!.width}px`;if(player.style.width!==width)player.style.width=width;}
  if(player.parentElement!==parent)parent.append(player);
  if(!visible)placeFloating();
 }
 const updateLayout=()=>{positionButtons();layout();};
 const scan=()=>{positionButtons();for(const b of added)if(!b.isConnected)added.delete(b);document.querySelectorAll<HTMLElement>('.ark-item-container').forEach(el=>{if(el.querySelector('.mc-play')||!music(el))return;const b=document.createElement('button');b.className='mc-play';b.innerHTML=music(el)?.url===activeUrl&&!audio.paused&&!audio.error?pauseIcon:playIcon;b.title='播放 / 暂停音乐';b.setAttribute('aria-label','播放 / 暂停音乐');b.onclick=e=>{e.preventDefault();e.stopImmediatePropagation();void play(el);};b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();e.stopImmediatePropagation();void play(el);};if(!originalPositions.has(el)){originalPositions.set(el,el.style.position);if(getComputedStyle(el).position==='static')el.style.position='relative';}el.append(b);added.add(b);if(ro&&!observed.has(el)){observed.add(el);ro.observe(el);}positionButtons();});layout();};
 const scanTimer=setInterval(()=>{if(!disposed)scan();},750);
 window.addEventListener('scroll',updateLayout,true);window.addEventListener('resize',updateLayout);window.addEventListener('pointerdown',click,true);window.addEventListener('click',click,true);scan();
 return ()=>{disposed=true;clearBuffering();clearInterval(scanTimer);ro?.disconnect();window.removeEventListener('scroll',updateLayout,true);window.removeEventListener('resize',updateLayout);window.removeEventListener('pointerdown',click,true);window.removeEventListener('click',click,true);audio.pause();audio.removeAttribute('src');audio.load();player?.remove();added.forEach(b=>b.remove());originalPositions.forEach((v,el)=>el.style.position=v);document.querySelectorAll('.mc-player').forEach(e=>e.remove());style.remove();};
}
