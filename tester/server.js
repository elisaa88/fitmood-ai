// Piccolo server statico che serve la cartella sito/ sul computer (http://127.0.0.1:<porta>/).
// Serve solo alle prove: nessuna dipendenza, nessun dato salvato.
// Uso da solo:  node tester/server.js [porta]   poi apri http://127.0.0.1:8080/ nel browser.
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");

const SITO = path.join(__dirname, "..", "sito");
const TIPI = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".wasm": "application/wasm", ".woff2": "font/woff2",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".tflite": "application/octet-stream", ".task": "application/octet-stream",
  ".txt": "text/plain; charset=utf-8", ".webmanifest": "application/manifest+json"
};

function avvia(porta = 0) {
  return new Promise((ok, ko) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.endsWith("/")) p += "index.html";
      const file = path.normalize(path.join(SITO, p));
      if (!file.startsWith(SITO)) { res.writeHead(403); return res.end(); }
      fs.stat(file, (err, st) => {
        if (err || !st.isFile()) { res.writeHead(404); return res.end("non trovato"); }
        res.writeHead(200, { "Content-Type": TIPI[path.extname(file)] || "application/octet-stream", "Content-Length": st.size, "Cache-Control": "no-store" });
        fs.createReadStream(file).pipe(res);
      });
    });
    server.on("error", ko);
    server.listen(porta, "127.0.0.1", () => ok({ server, url: "http://127.0.0.1:" + server.address().port + "/" }));
  });
}
module.exports = { avvia };

if (require.main === module) {
  avvia(+process.argv[2] || 8080).then(s => console.log("Sito di prova su " + s.url + " (Ctrl+C per fermare)"));
}
