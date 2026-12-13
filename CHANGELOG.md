# Changelog
| תאריך | מי | מה שונה | קבצים |
|---|---|---|---|
| 2026-12-10 | Refael (Claude) | 106 שפות: בחירת שפה, תרגום ממשק אוטומטי ע"י AI עם שמירה במכשיר, RTL לערבית/פרסית/אורדו ועוד, תוכנית לימודים לפי מדינה | web/index.html, www/index.html |
| 2026-12-10 | Refael (Claude) | עיצוב בסגנון Apple: משוב לחיצה, אנימציות קפיץ, סרגלים שקופים, טיפוגרפיה, מעבר בין מסכים, נגישות; כללי סנכרון אוטומטי | web/index.html, www/index.html, CLAUDE.md |
| 2026-12-10 | חבר (עם Claude) | עיצוב חדש בסגנון שיחה: מסך בית עם ברכה ותיבת כתיבה, תפריט צד עם היסטוריית שיעורים, תשובות מעוצבות עם העתקה/הקראה/דיווח | web/index.html, www/index.html, www/fonts/ |
| 2026-12-10 | חבר (עם Claude) | רקע שחור כברירת מחדל ובחירה בין כהה לבהיר בהגדרות | web/index.html, www/index.html |
| 2026-12-10 | חבר (עם Claude) | מראה משלו: דמות מנורה מחייכת, זוהר מונפש, אריחי מקצועות מבריקים | web/index.html, www/index.html |
| 2026-12-10 | חבר (עם Claude) | אייקון חדש (כולל אייקון אדפטיבי לאנדרואיד), מסך פתיחה, תמונה ראשית בלי שורת השפות ו־12 צילומי מסך חדשים. versionCode לא שונה (עדיין 1) | android/app/src/main/res/, www/icon-*.png, store/, tools/ |
| 2026-12-10 | חבר (עם Claude) | הכנת השרת לעלייה לאוויר: קובץ Render, ‏Dockerfile, מדריך העלאה וכלי שמעדכן את כתובת השרת ב־config.js. השרת עצמו עוד לא עלה, ו־config.js עדיין עם כתובת לדוגמה | render.yaml, server/Dockerfile, server/DEPLOY.md, tools/set-server.mjs |
| 2026-12-10 | חבר (עם Claude) | מיזוג עם 106 השפות של Refael: בחירת השפה בתפריט הצד מציגה את כל השפות, וכיוון הכתיבה נקבע לפי השפה | web/index.html, www/index.html, CHANGELOG.md |
| 2026-12-10 | חבר (עם Claude) | מראה שלא נראה כמו AI: צבעים אחידים בלי מעברי צבע וזוהר, מרקם נייר עדין, קו מצויר ביד מתחת לכותרת, כפתורים ואריחים שטוחים עם שוליים תחתונים, סרטונים על רקע אחיד בלי נצנוצים | web/index.html, www/index.html |
| 2026-12-10 | חבר (עם Claude) | מיזוג עם שכבת ה־Apple של Refael: כל השורות ב־CHANGELOG נשמרו, והשכבה שלו נשארה כמו שהיא. נוספה אחריה שכבה קצרה שמחליפה רק את השקיפות המטושטשת והצללים הרכים במשטחים אחידים (כדי שלא ייראה כמו AI), ושומרת את האנימציות, משוב הלחיצה והנגישות | web/index.html, www/index.html, CHANGELOG.md |
| 2026-12-10 | Refael (Claude) | תיקון שפות: תרגום הממשק ב-5 חלקים במקביל עם ניסיון חוזר, הודעה אם נכשל, שמירה חלקית | web/index.html, www/index.html |
| 2026-12-10 | חבר (עם Claude) | מראה של בית ספר ולא של AI: מסך בית של לימודים (שיעור להמשך, מקצועות, יעד יומי) במקום מסך צ'אט, לוגו מנורה בלי פרצוף, נייר מחברת עם שורות, דיו כחולה ושוליים באדום (ערכת 'מחברת' כברירת מחדל, מצב בהיר כברירת מחדל), ניסוחים של מורה ('שאלה למורה'). אייקון, מסך פתיחה, תמונה ראשית ו־12 צילומי מסך חדשים באותו סגנון. versionCode לא שונה | web/index.html, www/index.html, tools/make_icon.py, tools/assets.py, tools/feature.py, store/, www/icon-*.png, android/app/src/main/res/ |
| 2026-12-10 | Refael (Claude) | פרסומות AdMob (אנדרואיד בלבד): באנר בבית ובספרייה, פרסומת מלאה אחרי שיעור (פעם ב-5 דק׳ לכל היותר), מותאם למדיניות Families (ילדים, לא מותאם אישית, דירוג G). כרגע test:true. עודכנה מדיניות הפרטיות | www/ads.js, www/config.js, www/index.html, www/privacy.html, android/app/src/main/AndroidManifest.xml, package.json |
| 2026-12-10 | חבר (עם Claude) | מעבר חד־פעמי למראה המחברת גם למי שבחר בעבר מצב כהה או ערכת צבעים אחרת (השם, הנקודות וההתקדמות נשמרים, ואפשר לבחור שוב כהה בהגדרות) | web/index.html, www/index.html |
| 2026-12-10 | Refael (Claude) | גרסה 1.1 (versionCode 2): פרסומות אמיתיות (test:false), AAB חתום | www/config.js, android/app/build.gradle, CLAUDE.md |
| 2026-12-10 | Refael (Claude) | מראה פחות "AI": מקצועות כעטיפות מחברת עם מדבקת שם, צבעים עמומים של ציוד בית ספר, פינות של כרטיסיה, בלי זוהר | web/index.html, www/index.html |
| 2026-12-10 | Refael (Claude) | שם האפליקציה בטלפון ובחנות: Lumi_LI. נוצרה ב-Play Console (חשבון Vaturi) עם משה כ-Admin; מדיניות פרטיות ב-GitHub Pages | android/app/src/main/res/values/strings.xml, capacitor.config.json |
| 2026-12-10 | Refael (Claude) | שם האפליקציה: Lumily AI (בטלפון ובחנות). ב-Play Console: כל הצהרות App content מולאו, קהל יעד 13+ | android/app/src/main/res/values/strings.xml, capacitor.config.json |
| 2026-12-10 | Refael (Claude) | לוגו חדש (שמש וספר) בכל מקום: אייקון, מסך פתיחה, באפליקציה ובחנות; השם Lumily AI בממשק; גרסה 1.2 (versionCode 3) | android/app/src/main/res/**, www/, web/index.html, store/, android/app/build.gradle |
| 2026-12-10 | Refael (Claude) | השרת תומך ב-Gemini (מפתח חינמי מ-AI Studio): LUMI_PROVIDER=gemini, GEMINI_API_KEY. render.yaml עבר ל-Gemini | server/server.js, render.yaml |
| 2026-12-10 | Refael (Claude) | שרת Gemini: ניסיון אוטומטי בשמות מודל חלופיים ולוג שגיאה מפורט | server/server.js |
| 2026-12-10 | Refael (Claude) | Gemini: מודל ברירת מחדל gemini-3.5-flash (2.5 הוצא משימוש) | server/server.js, render.yaml |
| 2026-12-10 | Refael (Claude) | האפליקציה מחוברת לשרת https://lumily-ai.onrender.com (Gemini). גרסה 1.3, versionCode 4 | www/config.js, android/app/build.gradle, CLAUDE.md |
| 2026-12-10 | Refael (Claude) | באנר פרסומת קטן בתחתית כל המסכים (לא רק בית/ספרייה); מדיניות פרטיות עודכנה. נכלל ב-1.3 | www/ads.js, www/privacy.html |
| 2026-12-10 | Refael (Claude) | אייקון האפליקציה בטלפון כולל עכשיו את הכיתוב Lumily AI. נכלל ב-1.3 | android/app/src/main/res/mipmap-* |
| 2026-12-10 | Refael (Claude) | גרסה 1.4 (versionCode 5): אייקון עם השם + באנר בכל המסכים | android/app/build.gradle, CLAUDE.md |
| 2026-12-11 | Refael (Claude) | תיקון שם בטלפון בעברית (values-iw היה Lumi) → Lumily AI. גרסה 1.5, versionCode 6 | android/app/src/main/res/values-iw/strings.xml, android/app/build.gradle, CLAUDE.md |
| 2026-12-11 | Refael (Claude) | פריסה לטלפון: בלי זום, בלי גלילה הצידה (כותרת), התוכן לא נכנס מתחת לפסי המערכת (SystemBars native), מסך הרשמה לא מוסתר ע"י הניווט/באנר, "ברוכים הבאים ל-Lumily AI". נכלל ב-1.5 | www/index.html, web/index.html, www/ads.js, capacitor.config.json |
| 2026-12-11 | Refael (Claude) | AI מהיר יותר: מודל gemini-3.5-flash-lite, מעבר אוטומטי למודל אחר בעומס (429/503), /health מציג שגיאה אחרונה | server/server.js |
| 2026-12-11 | Refael (Claude) | GitHub Action שמעיר את השרת ב-Render כל 10 דקות | .github/workflows/keep-awake.yml |
| 2026-12-12 | Refael (Claude) | חלון "נא לעדכן גרסה" כשיש גרסה חדשה בחנות (לעדכן versionCode ב-latest.json אחרי אישור בחנות) | www/update.js, www/index.html, latest.json |
| 2026-12-12 | Refael (Claude) | טוקנים: 50 בהתחלה, שיעור חדש 10, צ׳אט לפי אורך וזמן, כלים/תכנון 2, פרסומת +3, מתנה יומית +5 | www/tokens.js, www/ads.js, www/config.js, www/index.html |
| 2026-12-13 | Refael (Claude) | תיקון: חלון הטוקנים יכול היה להיכנס ללולאה ולהקפיא את המסך | www/tokens.js |
| 2026-12-13 | Refael (Claude) | גרסה 1.6 (versionCode 7) | android/app/build.gradle, www/update.js, CLAUDE.md |
