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

## Deploying

The site is a standard Next.js app: on Vercel, import the repository and set the root directory to `apps/web`.

- **Social cards and SEO.** Every page gets a canonical link and a share card, and `/sitemap.xml` and `/robots.txt` are generated. They use `SITE_URL`, which on Vercel defaults to the project's production domain.
- **Visit counts.** Turn on Web Analytics in the Vercel project. It counts page views without cookies, and only loads on Vercel.

## How a sketch is built

1. **Notebook first.** Write the algorithm in plain NumPy in `notebooks/NN_name.ipynb`, plot it, check it against anything known in closed form, and export a few runs to `fixtures/name.json`.
2. **Core next.** Write the same algorithm in `packages/core/src` as a generator that yields an event per meaningful step, each pointing at a line of a short listing. Add a parity test that replays the fixtures.
3. **Figure next.** Draw the events in `apps/web`, wire up the controls and the "break it" presets.
4. **Lesson last.** Add the sketch to `apps/web/lib/site.ts`, write its Intuition, Maths and Code tabs in `apps/web/content/lessons/<slug>/`, its quiz in `lib/quizzes.ts`, and any new terms in `lib/glossary.ts`.


## Contributing

Ideas for sketches, fixes to explanations, and new "break it" presets are all welcome. Open an issue first for a new sketch, so we can agree on what the figure should show.

## Licence

MIT. See [LICENSE](LICENSE).
