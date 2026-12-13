/* בודק אם יש גרסה חדשה בחנות ומציג "נא לעדכן גרסה". לעדכון: מעלים את versionCode ב-latest.json בריפו אחרי שהגרסה אושרה בחנות. */
(function(){
  var CUR = 7; // = versionCode in android/app/build.gradle
  if(!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform())) return;
  var he = /^(he|iw)/i.test(document.documentElement.lang||navigator.language||'');
  fetch('https://vaturi8080-crypto.github.io/lumi/latest.json?t='+Date.now(),{cache:'no-store'})
  .then(function(r){return r.json()}).then(function(d){
    if(!d || !(d.versionCode > CUR)) return;
    var w=document.createElement('div');
    w.setAttribute('dir', he?'rtl':'ltr');
    w.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:24px;font-family:inherit';
    w.innerHTML='<div style="background:#fff;color:#1d1d1f;border-radius:20px;padding:24px;max-width:340px;width:100%;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.3)">'+
      '<div style="font-size:40px">✨</div>'+
      '<h2 style="margin:8px 0;font-size:20px">'+(he?'נא לעדכן גרסה':'Please update')+'</h2>'+
      '<p style="margin:0 0 18px;color:#555">'+(he?'יש גרסה חדשה של Lumily AI. עדכנו כדי להמשיך ליהנות מכל התכונות.':'A new version of Lumily AI is available.')+'</p>'+
      '<button id="lu-go" style="width:100%;padding:14px;border:0;border-radius:14px;background:#58B8F5;color:#fff;font-size:17px;font-weight:700">'+(he?'עדכון עכשיו':'Update now')+'</button>'+
      '<button id="lu-no" style="margin-top:8px;width:100%;padding:10px;border:0;background:none;color:#888;font-size:15px">'+(he?'אחר כך':'Later')+'</button></div>';
    document.body.appendChild(w);
    w.querySelector('#lu-go').onclick=function(){location.href='https://play.google.com/store/apps/details?id=app.lumi.learn'};
    w.querySelector('#lu-no').onclick=function(){w.remove()};
  }).catch(function(){});
})();
