# Lumi – הוראות עבודה משותפות (Refael + חבר)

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
- להעלות versionCode בלי לתאם (עכשיו: 1)

## מצב נוכחי
- גרסה 1.0 נבנתה ונחתמה (versionCode 1)
- חסר: לפרוס את server/ ולעדכן את www/config.js
