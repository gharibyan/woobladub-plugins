/** Streams one user-selected video to the private upload prepared by WooblaDub. */
import { open } from "node:fs/promises";
import { request } from "node:https";
import { basename, extname, resolve } from "node:path";
import { pipeline } from "node:stream/promises";
import { pathToFileURL } from "node:url";

const MAX_BYTES = 2_147_483_648;
const MIME = { ".mp4": "video/mp4", ".mov": "video/quicktime", ".webm": "video/webm", ".mkv": "video/x-matroska" };

/**
 * @param {string} path
 * @returns {Promise<{filename: string, content_type: string, size_bytes: number}>}
 */
export async function inspectVideo(path) {
  const file = await open(path, "r");
  try {
    const stat = await file.stat();
    if (!stat.isFile() || stat.size <= 0 || stat.size > MAX_BYTES) {
      throw new Error("Select a nonempty video file no larger than 2 GiB.");
    }
    return { filename: basename(path), content_type: MIME[extname(path).toLowerCase()] ?? "application/octet-stream", size_bytes: stat.size };
  } finally {
    await file.close();
  }
}

function uploadTarget(upload) {
  const url = new URL(upload.upload_url);
  const allowed = new Set(["storage.googleapis.com", "api.woobladub.com"]);
  if (url.protocol !== "https:" || !allowed.has(url.hostname) || url.username || url.password || url.port || url.hash) {
    throw new Error("The upload must use WooblaDub's HTTPS API or storage endpoint.");
  }
  if (typeof upload.upload_id !== "string" || !upload.upload_id ||
      typeof upload.content_type !== "string" || !upload.content_type ||
      !Number.isSafeInteger(upload.size_bytes) || upload.size_bytes <= 0 || upload.size_bytes > MAX_BYTES ||
      !upload.upload_headers || typeof upload.upload_headers !== "object" || Array.isArray(upload.upload_headers) ||
      !Object.entries(upload.upload_headers).every(([key, value]) => typeof value === "string" &&
        (/^x-goog-[a-z-]+$/i.test(key) || (key.toLowerCase() === "content-type" && value === upload.content_type)))) {
    throw new Error("The prepared upload is incomplete. Request another upload from WooblaDub.");
  }
  if (!Number.isFinite(Date.parse(upload.expires_at)) || Date.parse(upload.expires_at) <= Date.now()) {
    throw new Error("The upload link has expired. Request another upload from WooblaDub.");
  }
  return url;
}

/**
 * @param {string} path
 * @param {{upload_id: string, upload_url: string, upload_headers: Record<string, string>, expires_at: string, content_type: string, size_bytes: number}} upload
 * @param {typeof request} requestFn
 * @returns {Promise<{upload_id: string}>}
 */
export async function uploadVideo(path, upload, requestFn = request) {
  const url = uploadTarget(upload);
  const file = await open(path, "r");
  try {
    const stat = await file.stat();
    if (!stat.isFile() || stat.size !== upload.size_bytes) {
      throw new Error("The video's size changed. Prepare another upload for the current file.");
    }
    await new Promise((done, fail) => {
      const signed = Object.entries(upload.upload_headers).filter(([key]) => key.toLowerCase() !== "content-type");
      const headers = { ...Object.fromEntries(signed), "Content-Type": upload.content_type, "Content-Length": String(stat.size) };
      const outgoing = requestFn(url, { method: "PUT", headers }, (response) => {
        response.on("error", fail);
        response.on("end", () => {
          const status = response.statusCode ?? 0;
          if (status >= 200 && status < 300) done();
          else fail(new Error(`Video upload failed with HTTP ${status}. No processing was started.`));
        });
        response.resume();
      });
      outgoing.on("error", () => fail(new Error("Video upload failed. Check the connection and request another upload.")));
      outgoing.setTimeout(300_000, () => outgoing.destroy(new Error("Upload timed out.")));
      pipeline(file.createReadStream({ autoClose: false }), outgoing).catch(fail);
    });
    return { upload_id: upload.upload_id };
  } finally {
    await file.close();
  }
}

async function main() {
  const [mode, path] = process.argv.slice(2);
  if (!["--inspect", "--upload"].includes(mode) || !path) {
    throw new Error("Usage: node upload-video.mjs --inspect|--upload <video-path>; upload JSON is read from stdin.");
  }
  if (mode === "--inspect") return inspectVideo(resolve(path));
  let input = "";
  for await (const chunk of process.stdin) input += chunk;
  return uploadVideo(resolve(path), JSON.parse(input));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().then((result) => console.log(JSON.stringify(result))).catch((error) => {
    const known = /^(Select a nonempty|The upload |The prepared upload|The video's size|Video upload failed|Usage:)/.test(error.message);
    console.error(known ? error.message : "The video could not be uploaded. Check the selected file and prepared upload.");
    process.exitCode = 1;
  });
}
