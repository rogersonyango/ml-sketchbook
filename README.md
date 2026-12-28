<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-dark.svg">
    <img src="docs/images/logo-light.svg" alt="ML Sketchbook" height="77">
  </picture>
</h1>

**Don't just learn. Experiment.** Try it at **[mlsketchbook.com](https://mlsketchbook.com)**.

Interactive machine learning sketches. Each algorithm is a figure you can push around: drag the points, change the learning rate, step forward and back. The from-scratch code runs beside it, with the line doing the work lit up, and a NumPy notebook makes the same runs so you can check the maths yourself.

![Gradient descent zig-zags down to the minimum. Then the step size is set too big, and every step overshoots further than the last.](docs/images/gradient-descent.gif)

## The sketches

<table>
  <tr>
    <td width="300"><img src="docs/images/gradient-descent.png" alt="A path zig-zagging down a valley to its lowest point" width="280"></td>
    <td><strong>01 · Gradient descent</strong><br>Walk down a valley, then push the step size until it breaks.<br><br><a href="notebooks/01_gradient_descent.ipynb">Notebook</a> · <a href="packages/core/src/gradient-descent.ts">TypeScript</a></td>
  </tr>
  <tr>
    <td width="300"><img src="docs/images/k-means.png" alt="Three clusters of points, each shaded with its own region" width="280"></td>
    <td><strong>02 · K-means</strong><br>Drag the centres and watch them settle, or get stuck.<br><br><a href="notebooks/02_kmeans.ipynb">Notebook</a> · <a href="packages/core/src/kmeans.ts">TypeScript</a></td>
  </tr>
  <tr>
    <td width="300"><img src="docs/images/pca.png" alt="A tilted cloud of points with a line along its long axis" width="280"></td>
    <td><strong>03 · PCA</strong><br>Watch a direction swing round to the long axis of the data.<br><br><a href="notebooks/03_pca.ipynb">Notebook</a> · <a href="packages/core/src/pca.ts">TypeScript</a></td>
  </tr>
  <tr>
    <td width="300"><img src="docs/images/decision-trees.png" alt="Two classes of points, divided into rectangular regions" width="280"></td>
    <td><strong>04 · Decision trees</strong><br>Grow a tree a question at a time, then watch it overfit.<br><br><a href="notebooks/04_decision_trees.ipynb">Notebook</a> · <a href="packages/core/src/decision-tree.ts">TypeScript</a></td>
  </tr>
  <tr>
    <td width="300"><img src="docs/images/attention.png" alt="Words drawn as arrows, with the query for “cat” pointing closest to “sat”" width="280"></td>
    <td><strong>05 · Attention</strong><br>See where each word looks, and why transformers need positions.<br><br><a href="notebooks/05_attention.ipynb">Notebook</a> · <a href="packages/core/src/attention.ts">TypeScript</a></td>
  </tr>
</table>

Each one comes with a short lesson: the intuition, the maths, a walk through the code and a quiz. Three paths run through them, depending on what you're after:

![The route map: Foundations stops at all five sketches, Finding structure at K-means and PCA, and Towards transformers at gradient descent and attention.](docs/images/paths.png)

## Project layout

```
apps/web/          Next.js 16 site (App Router, Tailwind, MDX)
  app/             pages: home, sketches, paths, glossary, insights, resources, progress
  content/         lesson tabs (lessons/<sketch>/*.mdx) and Insights posts (insights/*.mdx)
  lib/             sketch, path, glossary and quiz data, the progress store, and server code (auth, database)
  prisma/          database schema and migrations (accounts only)
packages/core/     The algorithms, in TypeScript, as step generators
  src/             gradient-descent.ts, kmeans.ts, pca.ts, decision-tree.ts, attention.ts, datasets.ts, objectives.ts, vec.ts
  test/            unit tests + parity tests against the notebooks
notebooks/         NumPy implementations, one per sketch
fixtures/          Runs exported by the notebooks, read by the parity tests
docs/images/       The logo and pictures in this README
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

## How a sketch is built

1. **Notebook first.** Write the algorithm in plain NumPy in `notebooks/NN_name.ipynb`, plot it, check it against anything known in closed form, and export a few runs to `fixtures/name.json`.
2. **Core next.** Write the same algorithm in `packages/core/src` as a generator that yields an event per meaningful step, each pointing at a line of a short listing. Add a parity test that replays the fixtures.
3. **Figure next.** Draw the events in `apps/web`, wire up the controls and the "break it" presets.
4. **Lesson last.** Add the sketch to `apps/web/lib/site.ts`, write its Intuition, Maths and Code tabs in `apps/web/content/lessons/<slug>/`, its quiz in `lib/quizzes.ts`, and any new terms in `lib/glossary.ts`.


## Contributing

Ideas for sketches, fixes to explanations, and new "break it" presets are all welcome. Open an issue first for a new sketch, so we can agree on what the figure should show.

## Licence

MIT. See [LICENSE](LICENSE).
