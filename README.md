# ML Sketchbook

**Don't just learn. Experiment.**

Interactive machine learning sketches. Each algorithm is a figure you can push around: drag the points, change the learning rate, step forward and back. The from-scratch code runs beside it, with the line doing the work lit up, and a NumPy notebook makes the same runs so you can check the maths yourself.


## Project layout

```
apps/web/          Next.js 14 site (App Router, Tailwind)
packages/core/     The algorithms, in TypeScript, as step generators
  src/             gradient-descent.ts, kmeans.ts, pca.ts, decision-tree.ts, attention.ts, datasets.ts, objectives.ts, vec.ts
  test/            unit tests + parity tests against the notebooks
notebooks/         NumPy implementations, one per sketch
fixtures/          Runs exported by the notebooks, read by the parity tests
```

## Running it

Needs Node 18.17 or newer.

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

## How a sketch is built

1. **Notebook first.** Write the algorithm in plain NumPy in `notebooks/NN_name.ipynb`, plot it, check it against anything known in closed form, and export a few runs to `fixtures/name.json`.
2. **Core next.** Write the same algorithm in `packages/core/src` as a generator that yields an event per meaningful step, each pointing at a line of a short listing. Add a parity test that replays the fixtures.
3. **Figure last.** Draw the events in `apps/web`, wire up the controls and the "break it" presets.


## Contributing

Ideas for sketches, fixes to explanations, and new "break it" presets are all welcome. Open an issue first for a new sketch, so we can agree on what the figure should show.

## Licence

MIT. See [LICENSE](LICENSE).
