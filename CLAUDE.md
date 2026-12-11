# Lumi – הוראות עבודה משותפות (Refael + חבר)

## סנכרון אוטומטי (חובה, בלי שמישהו יבקש)
- בתחילת **כל** בקשה: `git pull origin main` וקריאת CHANGELOG.md. לספר למשתמש בשורה אחת מה השותף שינה מאז הפעם הקודמת.
- בסוף **כל** שינוי: שורה ב-CHANGELOG.md, commit, push לענף, Pull Request ומיזוג ל-main מיד (אם אין התנגשויות). כך השינוי מגיע לשותף בלי שאף אחד יצטרך להגיד לו.
- אם יש התנגשות: לא לדרוס את הקוד של השותף. לעצור ולשאול את המשתמש.

## לפני כל עבודה
1. git pull origin main
2. לקרוא את CHANGELOG.md כדי לדעת מה השתנה

## אחרי כל שינוי
1. לכתוב שורה ב-CHANGELOG.md: תאריך | מי | מה שונה | אילו קבצים
2. commit עם הודעה ברורה, ואז push
3. לעבוד בענף משלך (refael/... או friend/...) ולמזג ל-main דרך Pull Request

## אסור
- מפתחות API, קבצי .jks או סיסמאות בריפו
- לשנות את applicationId (app.lumi.learn)
- להעלות versionCode בלי לתאם (עכשיו: 6)

## מצב נוכחי
- גרסה 1.5 (Lumily AI) נבנתה ונחתמה (versionCode 6): אייקון עם השם, באנר בכל המסכים, מחוברת לשרת
- שרת: https://lumily-ai.onrender.com (Render, Gemini, מפתח GEMINI_API_KEY ב-Render)
