/* Lumi ads (Android only, Google AdMob).
   Families-policy safe: child-directed, under age of consent, non-personalized, content rating G.
   Banner at the bottom of every screen; one interstitial after a finished lesson, at most every 5 minutes.
   Lessons, quizzes and chat show only the bottom banner. Settings live in config.js (window.LUMI_ADS). */
(function () {
  const C = window.LUMI_ADS || {};
  const A = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;
  const off = { view() {}, lessonDone() {}, ob() {} };  // no reward() outside the app
  if (!A || C.enabled === false) { window.LumiAds = off; return; }

  const test = C.test !== false;
  const opt = id => ({ adId: id, isTesting: test, npa: true });
  const GAP_MS = (C.interstitialEveryMin || 5) * 60000;
  let ready = false, bh = 0, bannerOn = false, interReady = false, lastInter = Date.now();

  function navHeight() {
    const n = document.getElementById('nav');
    if (!n) return 0;
    const cs = getComputedStyle(n);
    return cs.position === 'fixed' ? Math.round(n.getBoundingClientRect().height) : 0;
  }
  function pad(px) { document.body.style.paddingBottom = px ? px + 'px' : ''; document.documentElement.style.setProperty('--adh', (px || 0) + 'px'); }
  let obOpen = false, curView = 'home';

  async function prepInter() {
    if (!C.interstitial) return;
    try { await A.prepareInterstitial(opt(C.interstitial)); interReady = true; } catch (e) { interReady = false; }
  }

  let rewardReady = false, rewarded = false;
  async function prepReward() {
    if (!C.rewarded) return;
    try { await A.prepareRewardVideoAd(opt(C.rewarded)); rewardReady = true; } catch (e) { rewardReady = false; }
  }

  const init = A.initialize({
    initializeForTesting: test,
    tagForChildDirectedTreatment: true,
    tagForUnderAgeOfConsent: true,
    maxAdContentRating: 'General'
  }).then(() => {
    ready = true;
    try { A.addListener('bannerAdSizeChanged', s => { bh = s && s.height || 0; pad(bannerOn ? bh : 0); }); } catch (e) {}
    try { A.addListener('onRewardedVideoAdReward', () => { rewarded = true; }); } catch (e) {}
    prepInter(); prepReward();
  }).catch(() => {});

  async function showBanner() {
    if (!C.banner) return;
    await init; if (!ready) return;
    try {
      if (bannerOn) { await A.resumeBanner(); pad(bh); return; }
      await A.showBanner({ ...opt(C.banner), adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: navHeight() });
      bannerOn = true;
    } catch (e) {}
  }
  async function hideBanner() {
    if (!bannerOn) return;
    try { await A.hideBanner(); } catch (e) {}
    pad(0);
  }

  window.LumiAds = {
    view(v) { curView = v; obOpen ? hideBanner() : showBanner(); },
    ob(on) { obOpen = on; on ? hideBanner() : showBanner(); },
    async reward() {
      if (!C.rewarded) { // no rewarded unit yet: use the interstitial unit, reward after it closes
        await init; if (!ready) return false;
        if (!interReady) await prepInter();
        if (!interReady) return false;
        await hideBanner(); let ok = false;
        try { await A.showInterstitial(); ok = true; } catch (e) {}
        interReady = false; lastInter = Date.now(); showBanner(); prepInter();
        return ok;
      }
      await init; if (!ready) return false;
      if (!rewardReady) await prepReward();
      if (!rewardReady) return false;
      rewarded = false; rewardReady = false;
      await hideBanner();
      let r = null;
      try { r = await A.showRewardVideoAd(); } catch (e) {}
      showBanner(); prepReward(); lastInter = Date.now();
      return rewarded || !!(r && r.amount);
    },
    async lessonDone() {
      if (!interReady || Date.now() - lastInter < GAP_MS) return;
      await hideBanner();
      try { await A.showInterstitial(); lastInter = Date.now(); } catch (e) {}
      interReady = false; prepInter();
    }
  };
})();
