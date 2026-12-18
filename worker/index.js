const API = "https://api.github.com";
const ROOT = "workspace";
const MANIFEST = ROOT + "/manifest.json";
const MAX_FILE_BYTES = 8 * 1024 * 1024;

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET,PUT,DELETE,OPTIONS",
    "access-control-allow-headers": "content-type"
  }
});
const fail = (message, status = 500) => json({ error: message }, status);
const repoPath = env => "/repos/" + env.GITHUB_OWNER + "/" + env.GITHUB_REPO;
const branch = env => env.GITHUB_BRANCH || "main";

function decodeJwtPart(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  return JSON.parse(atob(padded));
}
async function verifyAccess(request, env) {
  const audience = env.CF_ACCESS_AUD;
  const team = env.CF_ACCESS_TEAM_DOMAIN;
  const token = request.headers.get("cf-access-jwt-assertion");
  if (!audience || !team) throw Object.assign(new Error("Cloudflare Access is not configured. Protect this Worker with a Cloudflare Access application and set CF_ACCESS_AUD and CF_ACCESS_TEAM_DOMAIN."), { status: 503 });
  if (!token) throw Object.assign(new Error("Sign in through the workspace access page to use cloud storage."), { status: 401 });
  const parts = token.split(".");
  if (parts.length !== 3) throw Object.assign(new Error("Invalid access token"), { status: 401 });
  const header = decodeJwtPart(parts[0]);
  const claims = decodeJwtPart(parts[1]);
  const issuer = "https://" + team.replace(/^https?:\\/\\//, "").replace(/\\/$/, "");
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (claims.iss !== issuer || !aud.includes(audience) || (claims.exp && claims.exp <= Date.now() / 1000) || (claims.nbf && claims.nbf > Date.now() / 1000)) {
    throw Object.assign(new Error("Workspace access token is expired or not valid for this application."), { status: 401 });
  }
  const certResponse = await fetch(issuer + "/cdn-cgi/access/certs");
  if (!certResponse.ok) throw Object.assign(new Error("Could not verify Cloudflare Access identity."), { status: 503 });
  const certs = await certResponse.json();
  const jwk = (certs.keys || []).find(key => key.kid === header.kid && key.kty === "RSA");
  if (!jwk) throw Object.assign(new Error("Unknown Cloudflare Access signing key."), { status: 401 });
  const publicKey = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const signature = Uint8Array.from(atob(parts[2].replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - parts[2].length % 4) % 4)), c => c.charCodeAt(0));
  const valid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", publicKey, signature, new TextEncoder().encode(parts[0] + "." + parts[1]));
  if (!valid) throw Object.assign(new Error("Workspace access token signature is invalid."), { status: 401 });
}
async function gh(env, path, options = {}) {
  const response = await fetch(API + path, {
    ...options,
    headers: {
      accept: "application/vnd.github+json",
      authorization: "Bearer " + env.GITHUB_TOKEN,
      "x-github-api-version": "2022-11-28",
      "content-type": "application/json",
      ...(options.headers || {})
    }
  });
  const body = await response.text();
  if (!response.ok) {
    const error = new Error("GitHub API " + response.status + ": " + body.slice(0, 350));
    error.status = response.status;
    throw error;
  }
  return body ? JSON.parse(body) : null;
}
function decodeBase64(value) {
  const binary = atob(value.replace(/\\s/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
function bytesToBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}
function dataUrlBytes(value) {
  const match = /^data:([^;,]+)?;base64,([\\s\\S]*)$/.exec(value || "");
  if (!match) throw Object.assign(new Error("Invalid file data URL"), { status: 400 });
  const binary = atob(match[2]);
  if (binary.length > MAX_FILE_BYTES) throw Object.assign(new Error("Files are limited to 8 MB each in this GitHub-backed workspace."), { status: 413 });
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return { bytes, mime: match[1] || "application/octet-stream" };
}
async function getHead(env) {
  const ref = await gh(env, repoPath(env) + "/git/ref/heads/" + encodeURIComponent(branch(env)));
  return ref.object.sha;
}
async function readManifest(env) {
  try {
    const file = await gh(env, repoPath(env) + "/contents/" + MANIFEST + "?ref=" + encodeURIComponent(branch(env)));
    const text = file.encoding === "base64" ? decodeBase64(file.content) : file.content;
    const manifest = JSON.parse(text || "{}");
    return { items: Array.isArray(manifest.items) ? manifest.items : [] };
  } catch (error) {
    if (error.status === 404) return { items: [] };
    throw error;
  }
}
async function createBlob(env, content, encoding) {
  const result = await gh(env, repoPath(env) + "/git/blobs", {
    method: "POST",
    body: JSON.stringify({ content, encoding })
  });
  return result.sha;
}
async function commitChanges(env, changes, expectedRevision) {
  const parent = await getHead(env);
  if (expectedRevision && expectedRevision !== parent) {
    throw Object.assign(new Error("Workspace changed on another device. Refresh before saving again."), { status: 409 });
  }
  const parentCommit = await gh(env, repoPath(env) + "/git/commits/" + parent);
  const tree = [];
  for (const change of changes) {
    tree.push({
      path: change.path,
      mode: "100644",
      type: "blob",
      sha: change.delete ? null : await createBlob(env, change.content, change.encoding || "utf-8")
    });
  }
  const nextTree = await gh(env, repoPath(env) + "/git/trees", {
    method: "POST",
    body: JSON.stringify({ base_tree: parentCommit.tree.sha, tree })
  });
  const commit = await gh(env, repoPath(env) + "/git/commits", {
    method: "POST",
    body: JSON.stringify({ message: "MCI workspace sync", tree: nextTree.sha, parents: [parent] })
  });
  try {
    await gh(env, repoPath(env) + "/git/refs/heads/" + encodeURIComponent(branch(env)), {
      method: "PATCH",
      body: JSON.stringify({ sha: commit.sha, force: false })
    });
  } catch (error) {
    if (error.status === 422) throw Object.assign(new Error("Another device saved first. Refresh the workspace and retry; no remote data was overwritten."), { status: 409 });
    throw error;
  }
  return commit.sha;
}
async function loadFile(env, item) {
  if (!item || !item.blobSha) return fail("File content not found", 404);
  const blob = await gh(env, repoPath(env) + "/git/blobs/" + item.blobSha);
  if (blob.encoding !== "base64") return fail("Unsupported Git blob encoding", 415);
  const binary = atob(blob.content.replace(/\\s/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Response(bytes, {
    headers: {
      "content-type": item.mime || "application/octet-stream",
      "content-length": String(bytes.byteLength),
      "cache-control": "no-store"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, {
      status: 204,
      headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET,PUT,DELETE,OPTIONS",
        "access-control-allow-headers": "content-type"
      }
    });
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);\n    try { await verifyAccess(request, env); } catch (error) { return fail(error.message, error.status || 401); }
    if (!env.GITHUB_TOKEN || !env.GITHUB_OWNER || !env.GITHUB_REPO) {
      return fail("GitHub storage is not configured. Add GITHUB_TOKEN as a Worker secret and set GITHUB_OWNER, GITHUB_REPO and GITHUB_BRANCH.", 503);
    }
    try {
      if (url.pathname === "/api/health" && request.method === "GET") {
        const revision = await getHead(env);
        return json({ ok: true, storage: "github", revision, branch: branch(env) });
      }
      if (url.pathname === "/api/workspace" && request.method === "GET") {
        const [manifest, revision] = await Promise.all([readManifest(env), getHead(env)]);
        return json({ items: manifest.items, revision });
      }
      if (url.pathname === "/api/workspace" && request.method === "PUT") {
        const body = await request.json();
        if (!Array.isArray(body.items)) return fail("Expected an items array", 400);
        const old = await readManifest(env);
        const oldById = new Map(old.items.map(item => [item.id, item]));
        const items = [];
        const changes = [];
        for (const input of body.items) {
          if (!input || typeof input.id !== "string" || !input.name || !["folder", "note", "file"].includes(input.kind)) return fail("Invalid workspace item", 400);
          const item = { ...input };
          delete item.blob;
          if (item.kind === "file" && input.fileData) {
            const file = dataUrlBytes(input.fileData);
            const blobSha = await createBlob(env, bytesToBase64(file.bytes), "base64");
            item.blobSha = blobSha;
            item.mime = file.mime;
          } else if (item.kind === "file" && oldById.has(item.id)) {
            item.blobSha = oldById.get(item.id).blobSha;
          }
          delete item.fileData;
          items.push(item);
        }
        const revision = await commitChanges(env, [{
          path: MANIFEST,
          content: JSON.stringify({ version: 2, updatedAt: new Date().toISOString(), items }),
          encoding: "utf-8"
        }], body.revision);
        return json({ revision, count: items.length });
      }
      if (url.pathname === "/api/files/" && request.method === "GET") return fail("File id is required", 400);
      const fileMatch = /^\\/api\\/files\\/([^/]+)$/.exec(url.pathname);
      if (fileMatch && request.method === "GET") {
        const manifest = await readManifest(env);
        const item = manifest.items.find(entry => entry.id === decodeURIComponent(fileMatch[1]));
        return loadFile(env, item);
      }
      const itemMatch = /^\\/api\\/workspace\\/items\\/([^/]+)$/.exec(url.pathname);
      if (itemMatch) {
        const id = decodeURIComponent(itemMatch[1]);
        const body = request.method === "PUT" ? await request.json() : {};
        const manifest = await readManifest(env);
        const current = manifest.items.find(item => item.id === id);
        if (request.method !== "PUT" && request.method !== "DELETE") return fail("Method not allowed", 405);
        let nextItems = manifest.items.filter(item => item.id !== id);
        const changes = [];
        if (request.method === "PUT") {
          if (!body.item || body.item.id !== id || !["folder", "note", "file"].includes(body.item.kind)) return fail("Invalid item payload", 400);
          const item = { ...body.item };
          delete item.blob;
          if (body.fileData) {
            const file = dataUrlBytes(body.fileData);
            item.blobSha = await createBlob(env, bytesToBase64(file.bytes), "base64");
            item.mime = file.mime;
          } else if (item.kind === "file" && current && current.blobSha) {
            item.blobSha = current.blobSha;
          }
          nextItems.push(item);
        } else if (current && current.blobSha) {
          changes.push({ path: ROOT + "/files/" + id + ".bin", delete: true });
        }
        changes.push({
          path: MANIFEST,
          content: JSON.stringify({ version: 2, updatedAt: new Date().toISOString(), items: nextItems }),
          encoding: "utf-8"
        });
        const revision = await commitChanges(env, changes, body.revision);
        return json({ revision });
      }
      return fail("Unknown API route", 404);
    } catch (error) {
      return fail(error.message || "Storage error", error.status || 500);
    }
  }
};
