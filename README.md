# DataPath

**Learn data science and data engineering as one connected path, from the first math to complete systems.**

DataPath is a free, open-source web app of concepts, definitions, formulas, comparisons and interactive
animations, with practice questions and case studies. No account, no pricing, no code to write.

**Live site: https://datapath-red.vercel.app**

![The DataPath landing page: the name and a start button beside a large animated eye](docs/images/landing-dark.jpg)

## Contents

- [The idea](#the-idea)
- [A tour](#a-tour)
- [The learning path](#the-learning-path)
- [Architecture](#architecture)
- [Run it locally](#run-it-locally)
- [Project layout](#project-layout)
- [Working on the content](#working-on-the-content)
- [How far to trust it](#how-far-to-trust-it)
- [Privacy](#privacy)
- [Contributing](#contributing)
- [License](#license)

## The idea

Data science and data engineering knowledge is scattered across courses, books, blogs and documentation,
and it is hard to tell what to learn first. DataPath puts it in one place and in one order:

- **Concepts first.** Definitions, intuition, formulas and trade-offs. There are no coding drills.
- **A chain, not a pile.** Every module comes after what it builds on.
- **See it move.** Ideas are shown as animations you can drag, slide and break.
- **Get asked why.** Questions explain every option, including the wrong ones.

## What is inside

| Content                   | Count |
| ------------------------- | ----: |
| Lessons                   |   170 |
| Interactive animations    |   243 |
| Multiple-choice questions | 1,391 |
| Case studies              |    39 |
| Model profiles            |    50 |

## A tour

### Follow the path

Each track is a list of chapters in study order. Hover a module to see what it builds on and what it
leads to.

![The Data Scientist track: chapters of modules with a topic filter](docs/images/path.jpg)

### Play with the idea

Lessons carry interactive scenes. Here you drag a line and watch the squared errors grow and shrink.

![A linear regression animation with draggable points and a line](docs/images/lesson-animation.jpg)

### Practice

Four modes: learn, timed interview simulation, topic drill and module quiz.

![A quiz question with every option explained](docs/images/practice.jpg)

### Work a case

Multi-step scenarios with exhibits, hints, a scoring rubric and a model answer.

![A churn model case study beside its first step](docs/images/case-study.jpg)

### Light and dark

The interface follows your system theme, or the one you pick. A button in the header turns the
decorative animations off.

![The landing page in the light theme](docs/images/landing-light.jpg)

## The learning path

Start with the foundations, then follow either career track.

```mermaid
flowchart LR
  F["Shared Foundations<br/>21 modules"] --> S["Data Scientist<br/>94 modules"]
  F --> E["Data Engineer<br/>55 modules"]
```

| Track              | Chapters, in order                                                                                                                                                                                                                                                   |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared Foundations | Mathematics → Describing data and chance → Reasoning from samples → How data is structured                                                                                                                                                                           |
| Data Scientist     | Exploring data → First machine learning models → Statistical inference → The model families → Advanced machine learning → Neural networks → Modern deep learning → Applied domains → Metrics and experimentation → Causal inference → Machine learning in production |
| Data Engineer      | Building pipelines → Modeling and warehouses → Distributed processing → Orchestration and transformation → Cloud and scale → Streaming → Quality and governance → System design and strategy                                                                         |

## Architecture

DataPath is a static [Next.js](https://nextjs.org) site. All content lives in the repository, is checked
against schemas, and is rendered at build time. There is **no database, no server-side user data and no
environment variable** needed to run it.

```mermaid
flowchart LR
  subgraph Repo["Repository"]
    G["scripts/build-curriculum.mjs<br/>chapters and modules"] --> C["content/<br/>JSON and MDX"]
    S["content/schema.ts<br/>Zod schemas"] -.validates.-> C
  end
  subgraph Build["next build"]
    C --> L["Content loader<br/>src/lib/content"]
    L --> P["Static pages"]
    L --> I["Search index"]
  end
  subgraph Browser
    P --> U["Lessons, quizzes, cases"]
    U --> A["Animations<br/>loaded when needed"]
    I --> O["In-browser search"]
  end
```

| Area       | Choice                                                           |
| ---------- | ---------------------------------------------------------------- |
| Framework  | Next.js 16 (App Router), React 19, TypeScript in strict mode     |
| Styling    | Tailwind CSS 4 with design tokens for both themes                |
| Content    | JSON and MDX, validated with Zod                                 |
| Math       | KaTeX, rendered at build time                                    |
| Animations | Custom SVG and canvas scenes, with [Motion](https://motion.dev)  |
| Search     | [Orama](https://orama.com), running in the browser               |
| Tests      | Vitest (unit), Playwright and axe (end to end and accessibility) |

Design decisions worth knowing:

- **Content is code.** A content error fails the build, so it cannot reach the site.
- **The order is enforced.** The curriculum generator refuses to write if a module comes before one of
  its prerequisites, or belongs to no chapter.
- **Small pages.** Server components by default. Each animation is downloaded only when it appears.
- **Pure logic.** Grading, question selection and case steps have no React and are unit-tested.

## Run it locally

You need Node.js 20.9 or newer.

```sh
git clone https://github.com/SAFIR-abdelaali/DataPath.git
cd DataPath
npm install
npm run dev
```

Open http://localhost:3000.

| Command                    | What it does                                           |
| -------------------------- | ------------------------------------------------------ |
| `npm run dev`              | Development server                                     |
| `npm run build`            | Validates the content, then builds the production site |
| `npm start`                | Serves the production build                            |
| `npm run typecheck`        | TypeScript                                             |
| `npm run lint`             | ESLint                                                 |
| `npm test`                 | Unit tests                                             |
| `npm run test:e2e`         | Browser tests (build first)                            |
| `npm run build:curriculum` | Regenerates the curriculum after editing chapters      |
| `npm run validate:content` | Checks content against the schemas and rules           |

To deploy, import the repository into any host that runs Next.js, such as Vercel. Setting
`NEXT_PUBLIC_SITE_URL` to your address is recommended, for correct links in the sitemap and previews.

## Project layout

```text
content/
  modules/<id>/     lesson.mdx, module.json and questions for one module
  cases/            case studies
  models/           model profiles
  schema.ts         the content schemas
  curriculum.json   generated, do not edit by hand
scripts/            curriculum generator and content validator
src/
  app/              pages and routes
  animations/       animation engines, scenes and the registry
  components/       interface components
  lib/              content loaders and the practice engine
tests/              unit and end-to-end tests
```

## Working on the content

1. Edit the files in `content/modules/<id>/`.
2. To add or move a module, edit `CHAPTERS` in `scripts/build-curriculum.mjs`, placing it after its
   prerequisites.
3. Run `npm run build:curriculum && npm run validate:content`.

Lesson MDX may only use the `Animation`, `ModelCompare` and `Callout` components. A literal dollar sign
in a JSON string is written `\\$`, because `$` starts math.

## How far to trust it

All content is **drafted and still being reviewed**. It was written from the sources listed on the
app's About page, but no module has yet had a second review by someone other than its author.

- Open points are recorded in each module's `needsReview` list.
- Scenarios and figures in case studies are invented, and many animation figures are schematic.
- Check anything that matters against the sources, and
  [report what is wrong](https://github.com/SAFIR-abdelaali/DataPath/issues).

## Privacy

There is no sign-in and no server-side user data. Nothing about your answers is saved: a quiz or case
study lasts until you leave the page. Your browser keeps only your theme, animation and keyboard-shortcut
settings. A deployment on Vercel also includes Vercel Analytics.

## Contributing

Corrections are the most useful contribution: flag a question in the app, or
[open an issue](https://github.com/SAFIR-abdelaali/DataPath/issues). Content must be original, checked
against at least two sources, and pass `npm run validate:content`.

## License

- Code: [MIT](LICENSE).
- Learning content in `content/`: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/),
  © 2026 SAFIR-abdelaali and DataPath contributors. Credit "DataPath" with a link to this repository.
