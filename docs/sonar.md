# Sonar

A SonarQube server runs locally at `http://localhost:9000` (override with `SONAR_HOST_URL`). The project key is `affirm-web-app`, configured in `sonar-project.properties`.

## Token

Create a **User token** in SonarQube (My Account > Security) and export it as `SONAR_TOKEN` from your user shell profile (`~/.zshrc`), outside the project:

```
export SONAR_TOKEN=<token>
```

Never put it in any file in this repository, including ignored ones, and never print it or paste it into docs or tickets. `~/.zshrc` is only read by interactive shells; from a script, IDE or agent use `zsh -ic 'npm run verify'`.

## Running

Run `npm run test:coverage` first so Sonar gets fresh coverage, then `npm run sonar`. The script fails if the quality gate fails or if there is any open issue or unreviewed hotspot, on old or new code.

## Rules

Only rules that apply to this project count: a React + TypeScript frontend (TypeScript, JavaScript, CSS, HTML).

- Start from the built-in "Sonar way" profiles.
- A rule that does not apply is excluded in `sonar-project.properties` (`sonar.issue.ignore.multicriteria`), with a comment explaining why, and only with the user's approval.
- Fix the code first. Never disable a rule, exclude a file or mark an issue as accepted or false positive just to get a clean result.
