#!/usr/bin/env node
/**
 * Zero-dependency local preview server with HTTP Range support.
 * Usage: node tools/serve.mjs [port] [--open]
 * Needed because large WAV / MP4 files should stream and seek properly.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const open = args.includes("--open");
const portArg = args.find((arg) => /^\d+$/.test(arg));
const port = Number(portArg || process.env.PORT || 8080);
const host = process.env.HOST || "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".flac": "audio/flac",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".zip": "application/zip",
};

function send(res, status, headers, stream) {
  res.writeHead(status, headers);
  if (stream) stream.pipe(res);
  else res.end();
}

function resolveFile(requestPath) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(requestPath, "http://localhost").pathname);
  } catch (error) {
    return null;
  }
  let file = path.join(ROOT, pathname);
  if (!file.startsWith(ROOT)) return null;
  try {
    const stat = fs.statSync(file);
    if (stat.isDirectory()) file = path.join(file, "index.html");
  } catch (error) {
    // Let the fallbacks below decide what to do.
  }
  try {
    const stat = fs.statSync(file);
    if (stat.isFile()) return { file, stat };
  } catch (error) {}
  if (!path.extname(pathname)) {
    try {
      const fallback = path.join(ROOT, "index.html");
      const stat = fs.statSync(fallback);
      return { file: fallback, stat };
    } catch (error) {}
  }
  return null;
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    res.end("Method not allowed");
    return;
  }
  const found = resolveFile(req.url || "/");
  if (!found) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  const { file, stat } = found;
  const ext = path.extname(file).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  const headers = {
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-cache",
    "Last-Modified": stat.mtime.toUTCString(),
  };
  const range = req.headers.range;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      res.end();
      return;
    }
    let start = match[1] === "" ? null : Number(match[1]);
    let end = match[2] === "" ? null : Number(match[2]);
    if (start === null && end === null) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      res.end();
      return;
    }
    if (start === null) {
      start = Math.max(0, stat.size - end);
      end = stat.size - 1;
    } else if (end === null || end >= stat.size) {
      end = stat.size - 1;
    }
    if (start > end || start >= stat.size) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      res.end();
      return;
    }
    res.writeHead(206, {
      ...headers,
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Content-Length": end - start + 1,
    });
    if (req.method === "HEAD") res.end();
    else fs.createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { ...headers, "Content-Length": stat.size });
  if (req.method === "HEAD") res.end();
  else fs.createReadStream(file).pipe(res);
});

server.listen(port, host, () => {
  const address = `http://${host === "0.0.0.0" ? "localhost" : host}:${port}/`;
  console.log(`\n  MlinzWine Portfolio · local preview\n  ${address}\n  Ctrl+C to stop\n`);
  if (open) {
    try {
      const command = process.platform === "darwin" ? "open" : process.platform === "win32" ? "cmd" : "xdg-open";
      const commandArgs = process.platform === "win32" ? ["/c", "start", "", address] : [address];
      spawn(command, commandArgs, { stdio: "ignore", detached: true }).unref();
    } catch (error) {}
  }
});
