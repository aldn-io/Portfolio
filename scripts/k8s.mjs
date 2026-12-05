#!/usr/bin/env node
/**
 * The site in Kubernetes; see README, Deploy.
 *   npm run k8s:ghcr       the image pull secret, from a read:packages token on stdin
 *   npm run k8s:deployer -- <file> a kubeconfig for an account that may only roll the site out
 *   npm run k8s:deploy -- [tag]    deploy/k8s with that image tag, or the running one
 *   npm run k8s:follow     the newest build on GHCR, if not running: its commit, then deploy
 * They act on kubectl's current context (KUBE_CONTEXT to pick another).
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { newestBuild } from "./image-tags.mjs";

const IMAGE = "ghcr.io/aldn-io/portfolio";
const NAMESPACE = "portfolio";
/** The account that rolls the site out (npm run k8s:deployer). */
const DEPLOYER = "deployer";

const CONTEXT = process.env.KUBE_CONTEXT;
const run = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, { stdio: ["pipe", "inherit", "inherit"], ...opts });
const read = (cmd, args) =>
  execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const kube = (args) => (CONTEXT ? ["--context", CONTEXT, ...args] : args);
const kubectl = (args, opts) => run("kubectl", kube(args), opts);
const kubectlRead = (args) => read("kubectl", kube(args));
const exists = (kind, name, namespace) => {
  try {
    kubectlRead(["get", kind, name, "-n", namespace]);
    return true;
  } catch {
    return false;
  }
};
const apply = (object) => kubectl(["apply", "-f", "-"], { input: JSON.stringify(object) });

/**
 * Writes a secret through stdin: its values never show in `ps` or land in a file. Replaced whole,
 * not applied: `kubectl apply` would keep a plaintext copy in its last-applied annotation.
 */
function applySecret(name, namespace, stringData, type = "Opaque") {
  const secret = {
    apiVersion: "v1",
    kind: "Secret",
    type,
    metadata: { name, namespace },
    stringData,
  };
  const verb = exists("secret", name, namespace) ? "replace" : "create";
  kubectl([verb, "-f", "-"], { input: JSON.stringify(secret) });
}

/** A key of a secret, decoded, for this script only: never printed. */
function secretValue(namespace, name, key) {
  const jsonpath = `jsonpath={.data.${key.replaceAll(".", "\\.")}}`;
  const b64 = kubectlRead(["get", "secret", name, "-n", namespace, "-o", jsonpath]);
  if (!b64) throw new Error(`No ${key} in secret ${namespace}/${name}`);
  return Buffer.from(b64, "base64").toString("utf8");
}

/** The running image of deployment/web, or "" before the first rollout. */
function runningImage() {
  return exists("deployment", "web", NAMESPACE)
    ? kubectlRead([
        "get",
        "deployment/web",
        "-n",
        NAMESPACE,
        "-o",
        "jsonpath={.spec.template.spec.containers[0].image}",
      ])
    : "";
}

/** The GitHub account a token belongs to: GHCR wants its name with the token. */
async function githubLogin(token) {
  const res = await fetch("https://api.github.com/user", {
    headers: { Authorization: `Bearer ${token}`, "User-Agent": "portfolio-k8s" },
  });
  if (!res.ok) throw new Error(`GitHub refused the token (HTTP ${res.status})`);
  return (await res.json()).login;
}

/**
 * The pull secret for the private image (deploy/k8s/deployment.yaml): a token of a GitHub
 * account that can read it, under that account's name.
 */
async function ghcr() {
  const token = readFileSync(0, "utf8").trim();
  if (!token) throw new Error("Pipe a GitHub token with read:packages only: … | npm run k8s:ghcr");
  const user = await githubLogin(token);
  const auth = Buffer.from(`${user}:${token}`).toString("base64");
  kubectl(["apply", "-f", "deploy/k8s/namespace.yaml"]);
  applySecret(
    "ghcr",
    NAMESPACE,
    {
      ".dockerconfigjson": JSON.stringify({
        auths: { "ghcr.io": { username: user, password: token, auth } },
      }),
    },
    "kubernetes.io/dockerconfigjson",
  );
  console.log(`Secret ${NAMESPACE}/ghcr`);
}

/**
 * The account that rolls the site out (k8s:follow): in the site's namespace only, it may update
 * the Deployment and the Service and follow the rollout; no secrets. Its kubeconfig goes to the
 * given file (readable by its owner only).
 */
function deployer() {
  const file = process.argv[3];
  if (!file) throw new Error("Give the kubeconfig's path: npm run k8s:deployer -- <file>");
  kubectl(["apply", "-f", "deploy/k8s/namespace.yaml"]);
  const metadata = { name: DEPLOYER, namespace: NAMESPACE };
  apply({ apiVersion: "v1", kind: "ServiceAccount", metadata });
  apply({
    apiVersion: "rbac.authorization.k8s.io/v1",
    kind: "Role",
    metadata,
    rules: [
      {
        apiGroups: ["apps"],
        resources: ["deployments"],
        verbs: ["get", "list", "watch", "create", "patch", "update"],
      },
      { apiGroups: ["apps"], resources: ["replicasets"], verbs: ["get", "list", "watch"] },
      {
        apiGroups: [""],
        resources: ["services"],
        verbs: ["get", "list", "create", "patch", "update"],
      },
      { apiGroups: [""], resources: ["pods"], verbs: ["get", "list", "watch"] },
    ],
  });
  apply({
    apiVersion: "rbac.authorization.k8s.io/v1",
    kind: "RoleBinding",
    metadata,
    roleRef: { apiGroup: "rbac.authorization.k8s.io", kind: "Role", name: DEPLOYER },
    subjects: [{ kind: "ServiceAccount", name: DEPLOYER, namespace: NAMESPACE }],
  });
  // A token that does not expire; deleting this secret revokes it.
  apply({
    apiVersion: "v1",
    kind: "Secret",
    type: "kubernetes.io/service-account-token",
    metadata: {
      name: `${DEPLOYER}-token`,
      namespace: NAMESPACE,
      annotations: { "kubernetes.io/service-account.name": DEPLOYER },
    },
  });
  kubectl(
    ["wait", "-n", NAMESPACE, `secret/${DEPLOYER}-token`, "--for=jsonpath={.data.token}"].concat(
      "--timeout=30s",
    ),
  );
  const token = secretValue(NAMESPACE, `${DEPLOYER}-token`, "token");

  // The cluster's address and CA, from the current context (only those leave this function).
  const { clusters } = JSON.parse(
    kubectlRead(["config", "view", "--minify", "--raw", "-o", "json"]),
  );
  const { server, "certificate-authority-data": ca } = clusters[0].cluster;
  const kubeconfig = {
    apiVersion: "v1",
    kind: "Config",
    clusters: [{ name: "cluster", cluster: { server, "certificate-authority-data": ca } }],
    users: [{ name: DEPLOYER, user: { token } }],
    contexts: [
      { name: DEPLOYER, context: { cluster: "cluster", user: DEPLOYER, namespace: NAMESPACE } },
    ],
    "current-context": DEPLOYER,
  };
  writeFileSync(file, JSON.stringify(kubeconfig, null, 2), { mode: 0o600 });
  console.log(`${file}: ${NAMESPACE}/${DEPLOYER} on ${server}`);
}

/**
 * deploy/k8s with the image tag given (main-<run>-<sha>), or the running one, stamped with the
 * time of this rollout (the pod's portfolio/deployed-at, shown at /version); waits for the
 * rollout and, when the new version does not come up, puts the previous one back.
 */
function deploy() {
  let tag = process.argv[3];
  if (!tag) {
    tag = runningImage().split(":")[1];
    if (!tag) throw new Error("Give a tag: npm run k8s:deploy -- main-<run>-<sha>");
  }
  if (!/^[\w][\w.-]{0,127}$/.test(tag)) throw new Error(`Not an image tag: ${tag}`);

  const pattern = new RegExp(`^(\\s*image: )${IMAGE.replaceAll(".", "\\.")}(:\\S+)?$`, "m");
  const stamp = /^(\s*portfolio\/deployed-at: ).*$/m;
  const manifests = read("kubectl", ["kustomize", "deploy/k8s"]);
  if (!pattern.test(manifests)) throw new Error(`No ${IMAGE} in deploy/k8s`);
  if (!stamp.test(manifests)) throw new Error("No portfolio/deployed-at in deploy/k8s");
  const input = manifests
    .replace(pattern, `$1${IMAGE}:${tag}`)
    .replace(stamp, `$1"${new Date().toISOString()}"`);
  kubectl(["apply", "-f", "-"], { input });
  try {
    kubectl(["rollout", "status", "deployment/web", "-n", NAMESPACE, "--timeout=5m"]);
  } catch (error) {
    try {
      kubectl(["rollout", "undo", "deployment/web", "-n", NAMESPACE]);
    } catch {
      // The first rollout has nothing to go back to.
    }
    throw error;
  }
  console.log(`${IMAGE}:${tag} is running`);
}

/**
 * Next to the cluster, every minute (README, Deploy): the newest build CI pushed to GHCR, if it
 * is not the one running, is checked out in this working copy (a clone of the repository: its
 * manifests and this script as they were for that build) and rolled out by `deploy`. Reads GHCR
 * with a read:packages token (the file GHCR_TOKEN_FILE); silent when there is nothing to do.
 */
async function follow() {
  const file = process.env.GHCR_TOKEN_FILE;
  const token = file ? readFileSync(file, "utf8").trim() : "";
  if (!token) throw new Error("GHCR_TOKEN_FILE: a file with a read:packages token");
  const name = IMAGE.replace(/^ghcr\.io\//, "");

  const basic = Buffer.from(`${await githubLogin(token)}:${token}`).toString("base64");
  const auth = await fetch(`https://ghcr.io/token?service=ghcr.io&scope=repository:${name}:pull`, {
    headers: { Authorization: `Basic ${basic}` },
  });
  if (!auth.ok) throw new Error(`GHCR refused the token (HTTP ${auth.status})`);
  const { token: pull } = await auth.json();
  const res = await fetch(`https://ghcr.io/v2/${name}/tags/list?n=1000`, {
    headers: { Authorization: `Bearer ${pull}` },
  });
  if (res.status === 404) return; // no build pushed yet
  if (!res.ok) throw new Error(`GHCR tags of ${IMAGE}: HTTP ${res.status}`);
  const newest = newestBuild((await res.json()).tags ?? []);
  if (!newest) return;

  const running = runningImage();
  if (running === `${IMAGE}:${newest.tag}`) return;

  console.log(`${new Date().toISOString()} ${running || "nothing"} → ${newest.tag}`);
  run("git", ["fetch", "--quiet", "origin", "main"]);
  run("git", ["checkout", "--quiet", "--detach", newest.sha]);
  run(process.execPath, ["scripts/k8s.mjs", "deploy", newest.tag]);
}

const commands = { ghcr, deployer, deploy, follow };
const command = commands[process.argv[2]];
if (!command) {
  console.error(`Usage: node scripts/k8s.mjs ${Object.keys(commands).join("|")}`);
  process.exit(1);
}
await command();
