// Square cursor plus a dotted frame that glides around whatever link or tile is hovered.
// Plain script so it also runs in the static export. Only on devices with a fine pointer.
const js = `{
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
const root=document.documentElement;
const dot=document.createElement('div');dot.className='cur';
const fr=document.createElement('div');fr.className='cur-frame';
document.body.append(fr,dot);
let target=null,x=-99,y=-99,raf=0;
const pick=el=>el&&el.closest&&el.closest('[data-cursor-frame], a, button, summary, .fig-media img, .cover img');
const box=el=>(el.matches('[data-cursor-frame]')&&el.querySelector('.frame')||el).getBoundingClientRect();
const hideFrame=()=>{target=null;delete fr.dataset.on};
const show=()=>{root.classList.add('has-cursor');dot.dataset.on=''};
const hide=()=>{root.classList.remove('has-cursor');delete dot.dataset.on;hideFrame()};
const place=()=>{
  if(!target)return;
  if(!target.isConnected){hideFrame();return}
  const r=box(target);
  if(r.bottom<0||r.top>innerHeight||!r.width){hideFrame();return}
  fr.style.left=(r.left-4)+'px';fr.style.top=(r.top-4)+'px';fr.style.width=(r.width+8)+'px';fr.style.height=(r.height+8)+'px';
};
const update=()=>{
  raf=0;
  dot.style.transform='translate3d('+x+'px,'+y+'px,0)';
  const t=pick(document.elementFromPoint(x,y));
  if(t!==target){
    const first=!target;target=t;
    if(t){if(first){fr.dataset.instant='';place();fr.offsetWidth;delete fr.dataset.instant}else place();fr.dataset.on=''}
    else delete fr.dataset.on;
  } else place();
};
const queue=()=>{if(!raf)raf=requestAnimationFrame(update)};
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;x=e.clientX;y=e.clientY;show();queue()},{passive:true});
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
document.addEventListener('mouseout',e=>{if(!e.relatedTarget)hide()});
addEventListener('blur',hide);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
addEventListener('pointerdown',()=>dot.dataset.down='');addEventListener('pointerup',()=>delete dot.dataset.down);
addEventListener('click',()=>setTimeout(queue,0),true);
window.__cursorReset=()=>{hideFrame();queue()};
}}`;

export function Cursor() {
  return <script data-keep="" dangerouslySetInnerHTML={{ __html: js }} />;
}
