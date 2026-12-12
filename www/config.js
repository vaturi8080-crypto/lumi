/* כתובת שרת ה-AI של לומי (התיקייה server). החליפו לכתובת השרת שלכם אחרי שהעליתם אותו.
   Address of your Lumi AI server (the server folder). Replace after you deploy it. */
window.LUMI_API = 'https://lumily-ai.onrender.com';

/* Google AdMob (Android app only). test:true shows Google's sample ads; set test:false for the Play Store release.
   Ads are child-directed, non-personalized and rated G (Google Play Families policy). */
window.LUMI_ADS = {
  enabled: true,
  test: false,
  appId: 'ca-app-pub-2806471067104295~9481891194',
  banner: 'ca-app-pub-2806471067104295/2963363118',
  interstitial: 'ca-app-pub-2806471067104295/1650281446',
  rewarded: '', // rewarded ad unit (empty = uses interstitial for 'watch ad for tokens')
  interstitialEveryMin: 5
};
