// Brian's open/close motion for a multi-page site. Runs in <head> before first paint.
// Leaving a case study remembers its slug; the next page (the index) then plays the close:
// the sidebar un-dims, the company steps back, and the project tree folds away.
const js = `(function(){
var d=document.documentElement,m=location.pathname.match(/work\\/([^/]+)/),from=null;
try{from=sessionStorage.getItem('rc-from');sessionStorage.removeItem('rc-from')}catch(e){}
window.__fx={
  leave:function(s){try{sessionStorage.setItem('rc-from',s)}catch(e){}},
  close:function(s){
    d.setAttribute('data-from','');
    var a=document.querySelector('.side a[href*="work/'+s+'/"]'),det=a&&a.closest('details'),li=a&&a.closest('.sub > li'),co=det&&det.closest('li');
    if(det){det.open=true;if(li)li.setAttribute('data-keep','');if(co)co.setAttribute('data-was','');det.offsetHeight;
      requestAnimationFrame(function(){requestAnimationFrame(function(){det.open=false;if(li)li.removeAttribute('data-keep')})})}
    setTimeout(function(){d.removeAttribute('data-from');if(co)co.removeAttribute('data-was')},700);
  }
};
document.addEventListener('playing',function(e){if(e.target.classList)e.target.classList.add('is-playing')},true);
if(m)addEventListener('pagehide',function(){window.__fx.leave(m[1])});
else if(from)document.addEventListener('DOMContentLoaded',function(){window.__fx.close(from)});
})();`;

export function Motion() {
  return <script data-keep="" dangerouslySetInnerHTML={{ __html: js }} />;
}
