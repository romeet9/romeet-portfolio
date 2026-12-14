// Click any case study figure to view it full size. Plain script so it also works in the static export.
const js = `{const o=document.createElement('div');o.className='zoom';o.setAttribute('role','dialog');o.setAttribute('aria-label','Full size image');o.hidden=true;const i=document.createElement('img');o.appendChild(i);document.body.appendChild(o);
const close=()=>{o.hidden=true;document.documentElement.style.overflow=''};
document.addEventListener('click',e=>{const f=e.target.closest('.fig-media img, .cover img');if(f){i.src=f.currentSrc||f.src;i.alt=f.alt;o.hidden=false;o.scrollTop=0;document.documentElement.style.overflow='hidden';return}if(!o.hidden&&o.contains(e.target))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})}`;

export function Zoom() {
  return <script data-keep="" dangerouslySetInnerHTML={{ __html: js }} />;
}
