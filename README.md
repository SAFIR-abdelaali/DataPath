# DataPath

A free, open-source map of data science and data engineering knowledge: concepts, definitions,
formulas, comparisons and interactive animations, with practice questions and case studies.

No account, no pricing, no code to write.

## What is inside

| Track              | Modules | For                                                              |
| ------------------ | ------- | ---------------------------------------------------------------- |
| Shared Foundations | 21      | The mathematics, statistics and data concepts both careers share |
| Data Scientist     | 94      | Statistics, experimentation, machine learning and deep learning  |
| Data Engineer      | 55      | Pipelines, modeling, storage, distributed processing, platforms  |

The content is one chained path. It starts with the foundations, from the first math onward, and continues
into either career track. Each track is split into ordered chapters, and each module says
what to learn first.

- **170 lessons** with definitions, formulas, comparison tables, worked examples and common pitfalls.
- **243 interactive animations**: move a control and see what the idea does.
- **1,391 multiple-choice questions** in several modes, with an explanation for every option.
- **39 case studies** worked step by step, with hints, rubrics and model answers.
- **50 model profiles** that compare machine-learning models side by side.
- A roadmap with each track's prerequisites, and search.

## How far to trust it

All content is **drafted and still being reviewed**. It was written from the sources listed on the
app's About page, but no module has yet had a second review by someone other than its author.

- Open points are recorded in each module's `needsReview` list.
- Scenarios and figures in case studies are invented, and many animation figures are schematic.
- Check anything that matters against the sources, and
  [report what is wrong](https://github.com/SAFIR-abdelaali/DataPath/issues).

## Privacy

There is no sign-in and no server-side user data. Nothing about your answers is saved: a quiz or case
study lasts until you leave the page. Your browser keeps only your theme and keyboard-shortcut settings.

## Run it locally

You need Node.js 20.9 or newer. No environment variables are needed.

```sh
git clone https://github.com/SAFIR-abdelaali/DataPath.git
cd DataPath
npm install
npm run dev
```

Open http://localhost:3000.

## Contributing

Corrections are the most useful contribution: flag a question in the app, or
[open an issue](https://github.com/SAFIR-abdelaali/DataPath/issues). Content must be original, checked
against at least two sources, and pass `npm run validate:content`.

## License

- Code: [MIT](LICENSE).
- Learning content in `content/`: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), © 2026 SAFIR-abdelaali and DataPath
  contributors. Credit "DataPath" with a link to this repository.
