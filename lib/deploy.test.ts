import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { newestBuild } from "../scripts/image-tags.mjs";

describe("image tags", () => {
  it("follows the newest CI build, by run number, and ignores other tags", () => {
    expect(newestBuild([])).toBeNull();
    expect(newestBuild(["latest", "local", "main-x-abc1234"])).toBeNull();
    expect(newestBuild(["main-9-aaaaaaa", "main-12-bbbbbbb", "main-10-ccccccc", "latest"])).toEqual(
      { tag: "main-12-bbbbbbb", run: 12, sha: "bbbbbbb" },
    );
  });

  it("matches what CI pushes", () => {
    const ci = readFileSync(".github/workflows/ci.yml", "utf8");
    expect(ci).toContain('image="ghcr.io/aldn-io/portfolio:main-${GITHUB_RUN_NUMBER}-${GITHUB_SHA:0:7}"');
    expect(newestBuild(["main-42-0123abc"])?.sha).toBe("0123abc");
  });
});

describe("deployment", () => {
  const manifest = readFileSync("deploy/k8s/deployment.yaml", "utf8");
  const script = readFileSync("scripts/k8s.mjs", "utf8");

  it("runs the image CI pushes", () => {
    expect(manifest).toMatch(/^\s+image: ghcr\.io\/aldn-io\/portfolio$/m);
    expect(script).toContain('const IMAGE = "ghcr.io/aldn-io/portfolio"');
  });

  it("is stamped by k8s:deploy where the manifest says, and reaches the site", () => {
    expect(manifest).toMatch(/^\s+portfolio\/deployed-at: "unknown"$/m);
    expect(manifest).toContain("fieldPath: metadata.annotations['portfolio/deployed-at']");
    expect(manifest).toContain("name: APP_DEPLOYED_AT");
    expect(script).toContain("portfolio\\/deployed-at");
  });
});
