# ML Sketchbook

**Don't just learn. Experiment.**

Interactive machine learning sketches. Each algorithm is a figure you can push around: drag the points, change the learning rate, step forward and back. The from-scratch code runs beside it, with the line doing the work lit up, and a NumPy notebook makes the same runs so you can check the maths yourself.


## Project layout

```
apps/web/          Next.js 14 site (App Router, Tailwind, MDX)
  app/             pages: home, sketches, paths, glossary, insights, resources, progress
  content/         lesson tabs (lessons/<sketch>/*.mdx) and Insights posts (insights/*.mdx)
  lib/             sketch, path, glossary and quiz data, the progress store, and server code (auth, database)
  prisma/          database schema and migrations (accounts only)
packages/core/     The algorithms, in TypeScript, as step generators
  src/             gradient-descent.ts, kmeans.ts, pca.ts, decision-tree.ts, attention.ts, datasets.ts, objectives.ts, vec.ts
  test/            unit tests + parity tests against the notebooks
notebooks/         NumPy implementations, one per sketch
fixtures/          Runs exported by the notebooks, read by the parity tests
```

## Running it

Needs Node 20.19 or newer.

```bash
npm install
npm run dev
npm test
npm run typecheck
npm run build
```

To rerun the notebooks and regenerate the fixtures (Python 3.10+):

```bash
pip install -r notebooks/requirements.txt
npm run fixtures
npm test
```

## Accounts (optional)

The site works fully without accounts: progress is saved in the browser. With accounts set up, people can sign in with GitHub or Google and their progress follows them between devices. Anything they did before signing in is merged into their account.

1. **Database.** Create a Prisma Postgres database in the [Prisma Console](https://console.prisma.io). From its Connect page, copy the pooled connection string (`DATABASE_URL`) and the direct one (`DIRECT_URL`).
2. **Settings.** Copy `apps/web/.env.example` to `apps/web/.env` and fill it in. Generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32`.
3. **Tables.** Run `npm run db:migrate -w @ml-sketchbook/web`.
4. **GitHub sign-in.** GitHub → Settings → Developer settings → OAuth Apps → New OAuth App. Callback URL: `http://localhost:3000/api/auth/callback/github`. GitHub allows one callback URL per app, so make a second app for production with your real domain.
5. **Google sign-in.** Google Cloud Console → APIs & Services → Credentials → Create credentials → OAuth client ID → Web application. Add `http://localhost:3000/api/auth/callback/google` and your production equivalent as authorised redirect URIs.
6. **Production.** Add the same variables to your host (for example Vercel → Project → Settings → Environment Variables), with `BETTER_AUTH_URL` set to the live address, then redeploy.

A provider with no keys simply isn't offered, and with no database or secret the Sign in button doesn't appear at all.

## How a sketch is built

1. **Notebook first.** Write the algorithm in plain NumPy in `notebooks/NN_name.ipynb`, plot it, check it against anything known in closed form, and export a few runs to `fixtures/name.json`.
2. **Core next.** Write the same algorithm in `packages/core/src` as a generator that yields an event per meaningful step, each pointing at a line of a short listing. Add a parity test that replays the fixtures.
3. **Figure next.** Draw the events in `apps/web`, wire up the controls and the "break it" presets.
4. **Lesson last.** Add the sketch to `apps/web/lib/site.ts`, write its Intuition, Maths and Code tabs in `apps/web/content/lessons/<slug>/`, its quiz in `lib/quizzes.ts`, and any new terms in `lib/glossary.ts`.


## Contributing

Ideas for sketches, fixes to explanations, and new "break it" presets are all welcome. Open an issue first for a new sketch, so we can agree on what the figure should show.

## Licence

MIT. See [LICENSE](LICENSE).
