(function(){
'use strict';
var KEY='qimam-a11y-v1',root=document.documentElement;
var ICON={
 person:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="7.5" r="1.3"/><path d="M7 10.5h10M12 10.5v4.5M9.5 20l2.5-5 2.5 5"/></svg>',
 eye:'<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 text:'<svg viewBox="0 0 24 24"><path d="M4 7V5h16v2M9 19h6M12 5v14"/></svg>',
 focus:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
 hand:'<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2"/><path d="M12 8v5l-4 6M12 13l4 6M8 11h8"/></svg>',
 bolt:'<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
 brain:'<svg viewBox="0 0 24 24"><path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/></svg>',
 drop:'<svg viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
 link:'<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
 head:'<svg viewBox="0 0 24 24"><path d="M5 5v14M19 5v14M5 12h14"/></svg>',
 img:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 9"/></svg>',
 cursor:'<svg viewBox="0 0 24 24"><path d="m5 3 14 7-6 2-2 6z"/></svg>',
 stop:'<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>',
 moon:'<svg viewBox="0 0 24 24"><path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/></svg>',
 sun:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
 gray:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/></svg>',
 sat:'<svg viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M12 9v9"/></svg>',
 ruler:'<svg viewBox="0 0 24 24"><rect x="3" y="9" width="18" height="6" rx="1"/><path d="M7 9v3M11 9v3M15 9v3"/></svg>',
 undo:'<svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>'
};
/* flag -> html class(es) */
var FLAGS={readable:'a11y-readable',spacing:'a11y-spacing',lines:'a11y-lines',links:'a11y-links',headings:'a11y-headings',noimg:'a11y-noimg',cursor:'a11y-cursor',stop:'a11y-stop',motor:'a11y-motor',guide:'a11y-guide-on',dark:'a11y-contrast-dark',high:'a11y-contrast-high',gray:'a11y-gray',satlow:'a11y-sat-low',sathigh:'a11y-sat-high'};
var EXCL={dark:['high'],high:['dark'],satlow:['sathigh'],sathigh:['satlow']};
var PROFILES={
 lowvision:{label:'ضعف البصر',icon:'eye',on:{zoom:2,high:1,links:1}},
 dyslexia:{label:'عسر القراءة',icon:'text',on:{readable:1,spacing:1,lines:1}},
 adhd:{label:'مناسب لاضطراب فرط الحركة ونقص الانتباه',icon:'focus',on:{guide:1,stop:1}},
 motor:{label:'ضعف الحركة',icon:'hand',on:{motor:1,cursor:1}},
 seizure:{label:'آمن ضد نوبات الصرع',icon:'bolt',on:{stop:1,satlow:1}},
 cognitive:{label:'الإعاقة الإدراكية',icon:'brain',on:{links:1,headings:1,lines:1,stop:1}},
 colorblind:{label:'عمى الألوان',icon:'drop',on:{gray:1,links:1}}
};
var state={zoom:0};
try{var saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved&&typeof saved==='object')state=saved}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function apply(){
 Object.keys(FLAGS).forEach(function(k){root.classList.toggle(FLAGS[k],!!state[k])});
 ['a11y-zoom1','a11y-zoom2','a11y-zoom3'].forEach(function(c,i){root.classList.toggle(c,state.zoom===i+1)});
 refresh();
}
function setFlag(k,v){
 if(v){state[k]=1;(EXCL[k]||[]).forEach(function(o){delete state[o]})}else delete state[k];
}
function profileActive(p){var on=PROFILES[p].on;return Object.keys(on).every(function(k){return k==='zoom'?state.zoom>=on[k]:!!state[k]})}
function toggleProfile(p){
 var on=PROFILES[p].on,active=profileActive(p);
 Object.keys(on).forEach(function(k){if(k==='zoom')state.zoom=active?0:Math.max(state.zoom||0,on[k]);else setFlag(k,!active)});
 save();apply();
}
function toggle(k){setFlag(k,!state[k]);save();apply()}
function step(d){state.zoom=Math.max(0,Math.min(3,(state.zoom||0)+d));save();apply()}
function reset(){state={zoom:0};save();apply()}
/* ---- DOM ---- */
var ui=document.createElement('div');ui.className='a11y-ui';
var guide=document.createElement('div');guide.className='a11y-guide a11y-ui';guide.setAttribute('aria-hidden','true');
function optBtn(cfg){return '<button type="button" class="a11y-opt" '+cfg.attr+' aria-pressed="false">'+ICON[cfg.icon]+'<span>'+cfg.label+'</span></button>'}
var profiles=Object.keys(PROFILES).map(function(p){return optBtn({attr:'data-profile="'+p+'"',icon:PROFILES[p].icon,label:PROFILES[p].label})}).join('');
var content=[['readable','text','خط مقروء'],['spacing','text','تباعد الأحرف'],['lines','focus','تباعد الأسطر'],['links','link','إبراز الروابط'],['headings','head','إبراز العناوين'],['noimg','img','إخفاء الصور']].map(function(a){return optBtn({attr:'data-flag="'+a[0]+'"',icon:a[1],label:a[2]})}).join('');
var colors=[['dark','moon','وضع داكن'],['high','sun','تباين عالٍ'],['gray','gray','تدرّج رمادي'],['satlow','sat','تقليل التشبع'],['sathigh','sat','رفع التشبع']].map(function(a){return optBtn({attr:'data-flag="'+a[0]+'"',icon:a[1],label:a[2]})}).join('');
var nav=[['guide','ruler','مسطرة القراءة'],['cursor','cursor','مؤشر كبير'],['stop','stop','إيقاف الحركة'],['motor','hand','أهداف نقر أكبر']].map(function(a){return optBtn({attr:'data-flag="'+a[0]+'"',icon:a[1],label:a[2]})}).join('');
ui.innerHTML=
'<div class="a11y-fab" role="group" aria-label="أدوات إمكانية الوصول"><button type="button" class="a11y-open" aria-haspopup="dialog" aria-expanded="false" aria-label="فتح أداة إمكانية الوصول" title="إمكانية الوصول">'+ICON.person+'</button></div>'+
'<div class="a11y-panel" role="dialog" aria-modal="false" aria-labelledby="a11y-title" id="a11y-panel">'+
 '<div class="a11y-head"><span id="a11y-title">أداة إمكانية الوصول</span><button type="button" class="a11y-close" aria-label="إغلاق">×</button></div>'+
 '<div class="a11y-body">'+
  '<details class="a11y-sec" open><summary>نبذة مختصرة</summary><div class="a11y-grid">'+profiles+'</div></details>'+
  '<details class="a11y-sec"><summary>محتوى</summary><div class="a11y-grid"><div class="a11y-step"><span>حجم المحتوى</span><div><button type="button" data-step="-1" aria-label="تصغير">−</button><b class="a11y-zoomval">100%</b><button type="button" data-step="1" aria-label="تكبير">+</button></div></div>'+content+'</div></details>'+
  '<details class="a11y-sec"><summary>ألوان</summary><div class="a11y-grid">'+colors+'</div></details>'+
  '<details class="a11y-sec"><summary>تنقل</summary><div class="a11y-grid">'+nav+'</div></details>'+
 '</div>'+
 '<div class="a11y-foot"><button type="button" class="a11y-reset">'+ICON.undo+'<span>إعادة ضبط الكل</span></button><p class="a11y-note">هذه الأداة تساعد على تهيئة العرض ولا تغني عن معايير الوصول في تصميم الموقع.</p></div>'+
'</div>';
function refresh(){
 ui.querySelectorAll('[data-flag]').forEach(function(b){b.setAttribute('aria-pressed',state[b.dataset.flag]?'true':'false')});
 ui.querySelectorAll('[data-profile]').forEach(function(b){b.setAttribute('aria-pressed',profileActive(b.dataset.profile)?'true':'false')});
 var z=ui.querySelector('.a11y-zoomval');if(z)z.textContent=[100,110,120,135][state.zoom||0]+'%';
}
function init(){
 document.body.appendChild(guide);document.body.appendChild(ui);
 var panel=ui.querySelector('.a11y-panel'),openBtn=ui.querySelector('.a11y-open');
 function open(v){panel.classList.toggle('open',v);openBtn.setAttribute('aria-expanded',v?'true':'false');if(v)panel.querySelector('.a11y-close').focus();else openBtn.focus()}
 openBtn.addEventListener('click',function(){open(!panel.classList.contains('open'))});
 ui.querySelector('.a11y-close').addEventListener('click',function(){open(false)});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&panel.classList.contains('open'))open(false)});
 ui.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  if(b.dataset.flag)toggle(b.dataset.flag);
  else if(b.dataset.profile)toggleProfile(b.dataset.profile);
  else if(b.dataset.step)step(parseInt(b.dataset.step,10));
  else if(b.classList.contains('a11y-reset'))reset();
 });
 function move(y){if(root.classList.contains('a11y-guide-on'))guide.style.top=Math.max(0,y-23)+'px'}
 document.addEventListener('mousemove',function(e){move(e.clientY)});
 document.addEventListener('touchmove',function(e){if(e.touches[0])move(e.touches[0].clientY)},{passive:true});
 document.addEventListener('touchstart',function(e){if(e.touches[0])move(e.touches[0].clientY)},{passive:true});
 apply();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
