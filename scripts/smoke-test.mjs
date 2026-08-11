import { spawn } from "node:child_process";

const port = 3187;
const server = spawn(
  process.execPath,
  [
    "--require=./scripts/memory-shim.cjs",
    ".next/standalone/server.js",
  ],
  {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PORT: String(port),
      HOSTNAME: "127.0.0.1",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);

let serverOutput = "";
server.stdout.on("data", (chunk) => {
  serverOutput += chunk.toString();
});
server.stderr.on("data", (chunk) => {
  serverOutput += chunk.toString();
});

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch("http://127.0.0.1:" + port + "/api/health");
      if (response.ok) return response;
    } catch {
      // The process may still be starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error("TenderTwin did not become ready.\n" + serverOutput);
}

try {
  const healthResponse = await waitForServer();
  const health = await healthResponse.json();
  if (health.status !== "ok" || health.service !== "tendertwin") {
    throw new Error("Health endpoint returned an invalid payload.");
  }

  const routes = [
    ["/", "Good afternoon"],
    ["/analyze", "Turn a tender PDF"],
    ["/opportunities", "Know which opportunities"],
    ["/opportunities/sample-analysis", "Digital Services Framework"],
    ["/compliance", "Make every requirement accountable"],
    ["/evidence", "Keep bid evidence ready"],
    ["/agents", "See what every agent did"],
    ["/settings", "Configure the context"],
  ];

  for (const [route, expected] of routes) {
    const response = await fetch("http://127.0.0.1:" + port + route);
    const page = await response.text();
    if (!response.ok || !page.includes(expected) || !page.includes("TenderTwin")) {
      throw new Error(`Route ${route} did not render the expected workspace.`);
    }
  }

  console.log(`PASS: health endpoint and ${routes.length} workspace routes rendered successfully.`);
} finally {
  server.kill("SIGTERM");
}
