// Public build info, read at run time so one image works everywhere
// (same contract as the other aldn-io apps: see the deploy playbook).
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    {
      image: process.env.APP_IMAGE ?? null,
      commit: process.env.APP_COMMIT ?? null,
      deployedAt: process.env.APP_DEPLOYED_AT ?? null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
