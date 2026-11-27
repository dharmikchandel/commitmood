# CommitMood

CommitMood gives Git commit messages a personality. Paste a message or pick an example to see a mood, emoji, playful verdict, and vibe score. The analyzer uses commit prefixes and keywords. Verdicts can vary between runs, and your six most recent results are stored in this browser.

The app uses React, TypeScript, Vite, Tailwind CSS, and Vitest. Analysis and history work entirely in the browser.

## Run locally

Use Node.js 22.13 or newer in the Node.js 22 line to match CI.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Test, lint, and build

| Command | What it does |
| --- | --- |
| `npm test` | Runs the deterministic analyzer tests once with Vitest. |
| `npm run lint` | Checks the source with ESLint. |
| `npm run build` | Type-checks the project and builds the static app in `dist/`. |
| `npm run preview` | Serves an existing production build locally. |

## Run CI on GitHub-hosted runners

The [CI workflow](.github/workflows/ci.yml) uses a single `checks` job on `ubuntu-latest`. It checks out the project, sets up Node.js 22, installs the lockfile dependencies with `npm ci`, then runs tests, linting, and the production build in order.

Put the project in a GitHub repository with Actions enabled and push it to `main`. CI runs on that push and on pull requests targeting `main`. Once the workflow is on the repository's default branch, you can also open **Actions → CI → Run workflow**, choose the branch, and click **Run workflow**. Open the job log to see the runner and each check. [GitHub's manual workflow guide](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow)

## Move CI to a Tarvis self-hosted runner

1. Register your Tarvis-hosted runner with GitHub and give the repository access to it. Find the runner under **Settings → Actions → Runners** and confirm it is online.
2. In [the workflow](.github/workflows/ci.yml), change `jobs.checks.runs-on` from `ubuntu-latest` to the actual label or labels provided by your Tarvis runner. If you use a list, GitHub requires a runner to match every label. [GitHub's runner label guide](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/use-in-a-workflow)

   This example contains placeholder text. Replace it with the real label before using it.

   ```yaml
   runs-on: [REPLACE_WITH_ACTUAL_RUNNER_LABEL]
   ```

3. Push the workflow change and open **Actions → CI**. Verify the job log names your self-hosted runner and that the same install, test, lint, and build steps pass.

For the self-hosted portion of the tutorial, use a private repository with trusted contributors. Pull request jobs execute contributor code on the runner. [GitHub's self-hosted runner guidance](https://docs.github.com/en/actions/how-tos/manage-runners/self-hosted-runners/add-runners)
