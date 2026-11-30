# DataPath

A free, open-source map of data science and data engineering knowledge: concepts, definitions,
formulas, comparisons and interactive animations, organized into three tracks (Shared Foundations,
Data Scientist, Data Engineer) and five levels, with practice questions and case studies.

There are no accounts and no pricing. Progress is kept in your browser only.

## What is inside

- **Lessons** written from trusted sources, each with definitions, formulas, comparison tables,
  worked examples, pitfalls and animations. Progress is tracked in `CONTENT_STATUS.md`.
- **Practice**: multiple-choice questions in several modes with spaced repetition, and step-by-step
  case studies with model answers.
- **Model profiles** that compare machine-learning models side by side.

## Run it locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. No environment variables are needed.

Before proposing a change, run:

```sh
npm run typecheck && npm run lint && npm test && npm run build && npm run test:e2e
```

## Contributing

- Found a mistake? Flag the question in the app, which opens a prefilled GitHub issue, or open an issue
  directly.
- Writing content: read `CONTENT_SPEC.md` and `CONTENT_PIPELINE.md`. Content must be original, checked
  against at least two sources, and pass `npm run validate:content`.
- Architecture and conventions: `ARCHITECTURE.md`, `DESIGN.md` and `CLAUDE.md`. The roadmap is in
  `docs/plans/`.

## License

- Code: [MIT](LICENSE).
- Learning content in `content/`: [CC BY 4.0](LICENSE-CONTENT.md).
