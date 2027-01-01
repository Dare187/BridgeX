# BridgeX

One place that takes people from what they can already do to paid work. BridgeX brings together the ideas of SkillBridge
and Abled Me. It is for everyone, and it is built so that disabled people can use every part of it.

| Span | What it does |
| --- | --- |
| Discover | Finds skills in people's own stories, always with a quote. They keep or remove each one. |
| Learn | Five routes with one step at a time. A write-up and a quick question open the next step. |
| Enable | Free tools matched to what helps each person, and a way to report anything that is hard to use. |
| Connect | Real opportunities added by the team, with access details, matched to skills. |
| Earn | A record of paid work, and the pilot total for the team. |

BridgeX is separate from SkillBridge, with its own accounts and data.

## Run it on your computer

```bash
npm install
npm run dev      # http://localhost:3000
```

A small local database is made in `./data`. To use Postgres, copy `.env.example` to `.env.local` and set `DATABASE_URL`.

## Put it online

1. Create a Postgres database, such as a free Neon one, and copy its pooled address (it has `-pooler` in it).
2. Import this repository in Vercel and set `DATABASE_URL` to that address. It is the only setting. If it is added after the
   first deploy, or by connecting a Neon database in Vercel, **redeploy**. Until then, every form fails. The tables are made the
   first time someone uses the database, for example by creating an account.
3. Create your own account on the site. Then open the team area for it. In Neon's SQL Editor, which works on a phone, run:

   ```sql
   UPDATE users SET team = true WHERE email = 'you@example.com' RETURNING name, email, team;
   ```

   Use small letters for the email. On a computer, `npm run make-team -- you@example.com` does the same.
4. BridgeX doesn't send email yet. When someone forgets their password, run
   `npm run reset-link -- them@example.com https://your-address` on a computer, with `DATABASE_URL` set.

## Checks

- `npm test`: skill finding, matching, routes, passwords and colour contrast.
- `npm run typecheck`
- `npm run check-access`: walks through the running site with the keyboard and checks every page. Use an empty test
  database. The first time, run `npx playwright install chromium`. Instructions are at the top of the file.

These checks don't replace testing with people who use screen readers. No route is marked as tried until someone has (`triedBy` in `src/lib/routes.ts`).

## Rules that keep it usable

- **Every step is a real page and every form is a plain form** that posts to `src/app/do/[action]/route.ts`. Forms work without
  scripts. After each one, a page loads with a title that says what happened, and focus goes to the message.
- **Links between pages are plain `<a>` tags**, not Next's `Link`, so a screen reader always announces the new page.
- **Nothing is fixed to the screen**, and all sizes are in `rem`, so the page works at 200% text.
- **Use the parts in `src/components/form.tsx`** for every question. They tie labels, hints and errors together.
- **No skill without a quote, no made-up opportunities, and no lesson link that nobody has opened.**
- **Ask what helps, never for a diagnosis.** Those answers need consent, stay off the team pages and are hidden from the work
  profile unless the person shows them.
