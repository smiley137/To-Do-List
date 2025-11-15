// Simple To-Do List using Node.js HTTP module
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, "public");
const DATA_FILE = path.join(__dirname, "data.json");

// Helper to read/write JSON file
function readTasks() {
  try {
    const data = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeTasks(tasks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

// MIME types
const mime = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
};

// Create HTTP server
const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/")) {
    handleApi(req, res);
    return;
  }

  let filePath = req.url === "/" ? "/index.html" : req.url;
  const ext = path.extname(filePath);
  const contentType = mime[ext] || "text/plain";
  const fullPath = path.join(PUBLIC_DIR, filePath);

  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 Not Found");
    } else {
      res.writeHead(200, { "Content-Type": contentType });
      res.end(content);
    }
  });
});

// Handle API routes
function handleApi(req, res) {
  if (req.url === "/api/tasks" && req.method === "GET") {
    const tasks = readTasks();
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(tasks));
    return;
  }

  if (req.url === "/api/tasks" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      const { text } = JSON.parse(body);
      if (!text) {
        res.writeHead(400);
        return res.end("Missing task text");
      }
      const tasks = readTasks();
      const newTask = { id: Date.now(), text };
      tasks.push(newTask);
      writeTasks(tasks);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(newTask));
    });
    return;
  }

  if (req.url.startsWith("/api/tasks/") && req.method === "DELETE") {
    const id = Number(req.url.split("/").pop());
    let tasks = readTasks();
    tasks = tasks.filter((t) => t.id !== id);
    writeTasks(tasks);
    res.writeHead(200);
    res.end("Deleted");
    return;
  }

  res.writeHead(404);
  res.end("API route not found");
}

// Start server
server.listen(PORT, () => {
  console.log(`✅ To-Do Server running at http://localhost:${PORT}`);
});
