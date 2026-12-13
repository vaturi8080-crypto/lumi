/* Lumily tokens: start 50, lesson 10, chat by length+time, rewarded ad +3, daily gift +5. Stored on the device. */
(function(){
  var K='lumi-tok', AD=3, DAILY=5, START=50;
  var he=function(){return /^(he|iw)/i.test(document.documentElement.lang||navigator.language||'')};
  var L=function(h,e){return he()?h:e};
  var d; try{d=JSON.parse(localStorage.getItem(K))}catch(e){}
  if(!d||typeof d.n!=='number')d={n:START,day:''};
  function save(){try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}paint()}
  function paint(){var c=document.getElementById('tok'),t='🪙 '+d.n;if(c&&c.textContent!==t)c.textContent=t}
  function bump(){var c=document.getElementById('tok');if(!c)return;c.animate&&c.animate([{transform:'scale(1)'},{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:450})}
  function chip(){
    if(document.getElementById('tok'))return;
    var r=document.querySelector('.tools-r');if(!r)return;
    var b=document.createElement('button');b.id='tok';b.className='chipx';b.setAttribute('aria-label','Tokens');
    b.style.cssText='background:linear-gradient(135deg,#FFE27A,#FFB938);color:#5a3b00;flex:0 0 auto';
    b.onclick=function(){T.open()};r.insertBefore(b,r.firstChild);paint();
  }
  function modal(title,msg,need){
    var o=document.getElementById('tokm');if(o)o.remove();
    var w=document.createElement('div');w.id='tokm';w.dir=he()?'rtl':'ltr';
    w.style.cssText='position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:20px';
    var canAd=!!(window.LumiAds&&LumiAds.reward);
    w.innerHTML='<div style="background:var(--bg,#fff);color:var(--ink,#111);border-radius:22px;padding:22px;max-width:360px;width:100%;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.3)">'+
      '<div style="font-size:44px">🪙</div><h2 style="margin:6px 0 4px;font-size:21px">'+title+'</h2>'+
      '<div style="font-size:30px;font-weight:800;margin:4px 0">'+d.n+'</div>'+
      '<p style="margin:0 0 14px;opacity:.75;font-size:15px">'+msg+'</p>'+
      '<button id="tok-ad" style="width:100%;padding:14px;border:0;border-radius:14px;background:#58B8F5;color:#fff;font-size:17px;font-weight:700"'+(canAd?'':' disabled')+'>'+
        (canAd?L('🎬 צפייה בפרסומת  +'+AD,'🎬 Watch an ad  +'+AD):L('צפייה בפרסומות זמינה באפליקציה','Ads available in the app'))+'</button>'+
      '<div style="margin-top:14px;font-size:13px;opacity:.65;line-height:1.6">'+L('שיעור חדש: 10 · צ׳אט: 1+ לפי האורך והזמן · מתנה יומית: +'+DAILY,'New lesson: 10 · Chat: 1+ by length & time · Daily gift: +'+DAILY)+'</div>'+
      '<button id="tok-x" style="margin-top:10px;border:0;background:none;color:inherit;opacity:.6;font-size:15px;padding:8px">'+L('סגירה','Close')+'</button></div>';
    document.body.appendChild(w);
    w.onclick=function(e){if(e.target===w)w.remove()};
    w.querySelector('#tok-x').onclick=function(){w.remove()};
    var a=w.querySelector('#tok-ad');
    a.onclick=async function(){a.disabled=true;a.textContent='…';
      var ok=false;try{ok=await LumiAds.reward()}catch(e){}
      if(ok){T.add(AD);w.remove();toastT(L('+'+AD+' טוקנים! 🎉','+'+AD+' tokens! 🎉'));if(need&&d.n<need)T.need(need)}
      else{a.disabled=false;a.textContent=L('אין פרסומת כרגע, נסו שוב עוד רגע','No ad right now, try again soon')}};
  }
  function toastT(t){if(typeof toast==='function')toast(t)}
  var T=window.LumiTok={
    get:function(){return d.n},
    can:function(n){return d.n>=n},
    spend:function(n){if(d.n<n)return false;d.n-=n;save();return true},
    charge:function(n){d.n=Math.max(0,d.n-n);save()},
    add:function(n){d.n+=n;save();bump()},
    chatCost:function(chars,ms){return Math.max(1,Math.ceil(chars/600)+Math.floor(ms/20000))},
    need:function(n){modal(L('אין מספיק טוקנים','Not enough tokens'),L('צריך '+n+' טוקנים. צפו בפרסומת כדי לקבל עוד.','You need '+n+' tokens. Watch an ad to get more.'),n)},
    open:function(){modal(L('הטוקנים שלך','Your tokens'),L('משתמשים בטוקנים כדי ליצור שיעורים ולדבר עם ה-AI.','Tokens let you create lessons and chat with the AI.'))}
  };
  function daily(){var t=new Date().toISOString().slice(0,10);if(d.day===t)return;var first=!d.day;d.day=t;if(!first){d.n+=DAILY;setTimeout(function(){toastT(L('🎁 מתנה יומית: +'+DAILY+' טוקנים','🎁 Daily gift: +'+DAILY+' tokens'));bump()},1500)}save()}
  function boot(){chip();daily();var hdr=document.querySelector('header')||document.body;new MutationObserver(function(){if(!document.getElementById('tok'))chip()}).observe(hdr,{childList:true,subtree:true})}
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot):boot();
})();
