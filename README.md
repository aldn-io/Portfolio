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

Same shape as the other aldn-io apps: `NEXT_OUTPUT=standalone` switches
`next build` to standalone output for the container, and `GET /version`
returns `APP_IMAGE`, `APP_COMMIT` and `APP_DEPLOYED_AT`. The Dockerfile, CI
workflow and k8s manifests are not added yet.
