# Taskiii

אפליקציית ווב לניהול משימות אישיות, בעברית ובאנגלית. האפיון והשלבים: [PLAN.md](PLAN.md).

הרשמה והתחברות דרך Supabase. המשימות נשמרות ב-Supabase (הגדרת הטבלה: `supabase/tasks.sql`), עם עותק במכשיר.

התראות: `supabase/notifications.sql`, אז פריסת `supabase/functions/reminders` (בלי Verify JWT), ואז `supabase/cron.sql`.

## הרצה

```bash
npm install
```

```bash
npm run dev
```

בדיקות: `npm test`. בנייה: `npm run build`.

## Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
