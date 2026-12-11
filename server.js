import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { serveStatic } from "./utils/serveStatic.js";
import { contentType } from "./utils/contentType.js";
import { serveLiveData } from "./utils/serveLiveData.js";
import { saveData } from "./utils/saveData.js";

const HOST = 8000;
const __dirname = import.meta.dirname;
const publicDir = path.join(__dirname, "public");

const server = http.createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "POST") {
    serveStatic(res, 405, "text/plain", "Method not Allowed");
    return;
  }
  try {
    const pathname = new URL(req.url, "http://localhost:8000").pathname;
    const fileName =
      pathname === "/" ? "index.html" : decodeURIComponent(pathname.slice(1));
    const filePath = path.join(publicDir, fileName);
    if (!filePath.startsWith(publicDir + path.sep) && filePath !== publicDir) {
      serveStatic(res, 403, "text/plain", "Forbidden");
      return;
    }
    if (pathname === "/live") {
      serveLiveData(res, 10000);
    } else if (pathname === "/save") {
      await saveData(req, res, __dirname, fs, path);
    } else {
      const content = await fs.readFile(filePath);
      const ext = path.extname(filePath);
      serveStatic(res, 200, contentType(ext), content);
    }
  } catch (err) {
    if (err.code === "ENOENT") {
      try {
        const filePath = path.join(__dirname, "public", "404.html");
        const content = await fs.readFile(filePath);
        const ext = path.extname(filePath);
        serveStatic(res, 404, contentType(ext), content);
      } catch {
        serveStatic(res, 404, "text/plain", "404 Not Found");
      }
    } else {
      serveStatic(res, 500, "text/plain", "Internal Server Error");
    }
  }
});

server.listen(HOST, () => console.log("Connected on PORT :", HOST));
