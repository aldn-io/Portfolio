# Portfolio

A one-page portfolio drawn as a `git log --graph` of a life: school, an
exchange, an internship split off `main` and merge back, and each project
hangs from the branch it came from.

Next.js (App Router) + TypeScript, statically rendered, no client JavaScript
for the tree.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## Edit the content

- Colors live in `app/globals.css`: light by default, dark when the system asks
  for it or the visitor picks it with the header toggle.
- `content/site.ts` — name, handle, tagline, links, contact line. Leave out
  `email`, `linkedin`, `resume` or `contactText` and its buttons are hidden.
- `content/life.ts` — the tree:
  - `branches`: one root (no `from`) plus one branch per chapter, with its color
    and the branch it splits off from.
  - `events`: `milestone`, `project` or `merge`, each with a `branch` and a
    `date` (`"YYYY"` or `"YYYY-MM"`). A branch's first event is where it splits
    off; a `merge` joins it back (into `from`, or `into` if set).
- Project images go in `public/projects/`; leave `image` out for a card
  without one.

Lanes, curves and order are computed by `lib/layout.ts` (tested in
`lib/layout.test.ts`). A `merge` without a title is drawn as a small row
(date and branch only). An impossible tree — an unknown branch, a merge
before a branch starts, a bad date — fails the build with a message saying
which event is wrong.

## Deploy

Merging to `main` ships the site to `https://portfolio.aldn.io`:

1. CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests and build, then
   builds the arm64 image (`Dockerfile`, Next.js standalone) and pushes it to
   GHCR as `ghcr.io/aldn-io/portfolio:main-<run>-<sha7>`. The image job is
   skipped until the repository variable `DEPLOY` is `true`.
2. Next to the cluster, `npm run k8s:follow` runs every minute. When GHCR has
   a newer build than the one running, it checks out that commit and runs
   `k8s:deploy`, which applies `deploy/k8s` with that tag, waits up to five
   minutes and rolls back if the new pods don't come up.

GitHub never reaches the cluster: the follower pulls. The newest build always
wins, so a rollback is a revert pushed to `main`.

`GET /version` returns `APP_IMAGE`, `APP_COMMIT` and `APP_DEPLOYED_AT`, to
check what is live:

```bash
curl -s https://portfolio.aldn.io/version
```

One-time setup, with an admin kubeconfig (`scripts/k8s.mjs` documents each
command):

```bash
npm run k8s:ghcr < <read:packages token file>     # namespace + image pull secret
npm run k8s:deployer -- ~/.kube/portfolio-deployer  # namespace-limited deploy account
```

The follower then runs `GHCR_TOKEN_FILE=… KUBECONFIG=~/.kube/portfolio-deployer
npm run k8s:follow` from a clone of this repository.

## License

The code is under the [PolyForm Noncommercial License 1.0.0](LICENSE): you can read, use and change it for any non-commercial purpose, but not for commercial use.

If you use it, please credit Antonin Laudon ([aldn.io](https://aldn.io)).

All rights reserved on the content: the text and dates in `content/` and the pictures in `public/projects/`. The 3D-Party emulator in `public/demos/` is a team project and is not covered by this license.
