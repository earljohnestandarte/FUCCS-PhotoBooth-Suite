#!/usr/bin/env node
// @ts-nocheck
/*
 dev-runner.js
 Master automation script to detect local IPv4, update .env files,
 generate landing page, launch apps via concurrently, and open landing page.
*/

const fs = require('fs');
const fsPromises = fs.promises;
const path = require('path');
const { spawn } = require('child_process');
const net = require('net');

async function detectLocalIp() {
  try {
    // Use internal-ip if available, otherwise fallback to manual detection
    let ip;
    try {
      const internalIp = require('internal-ip');
      if (internalIp && internalIp.v4) {
        ip = internalIp.v4.sync();
      }
    } catch (e) {
      // internal-ip not installed; fallback to os.networkInterfaces
    }

    if (!ip) {
      const os = require('os');
      const nets = os.networkInterfaces();
      for (const name of Object.keys(nets)) {
        for (const net of nets[name]) {
          // Skip over non-IPv4 and internal (i.e. 127.0.0.1)
          if (net.family === 'IPv4' && !net.internal) {
            return net.address;
          }
        }
      }
      return null;
    }

    return ip || null;
  } catch (err) {
    return null;
  }
}

async function updateEnvFile(envPath, ip, apiPort, envKey) {
  try {
    let content = '';
    try {
      content = await fsPromises.readFile(envPath, 'utf8');
    } catch (e) {
      // File doesn't exist; we'll create it
      content = '';
    }

    const lines = content.split(/\r?\n/);
    const newValue = `https://${ip}:${apiPort}`;
    let found = false;
    const outLines = lines.map((line) => {
      // ignore empty and comment-only lines when matching key
      const trimmed = line.trim();
      if (!trimmed) return line;
      // match lines like KEY=... or export KEY=...
      const regex = new RegExp(`^(?:export\\s+)?(${envKey})\\s*=.*$`);
      if (regex.test(trimmed)) {
        found = true;
        return `${envKey}=${newValue}`;
      }
      return line;
    });

    if (!found) {
      // preserve trailing newline if file not empty
      if (outLines.length > 0 && outLines[outLines.length - 1].trim() !== '') {
        outLines.push('');
      }
      outLines.push(`${envKey}=${newValue}`);
    }

    const final = outLines.join('\n');
    await fsPromises.mkdir(path.dirname(envPath), { recursive: true });
    await fsPromises.writeFile(envPath, final, 'utf8');
    console.log(`Updated: ${envPath}`);
  } catch (err) {
    throw new Error(`Failed to update env file ${envPath}: ${err.message}`);
  }
}

// Note: Assumed imports like fsPromises and path are available in the full script context.

async function generateLandingPage(outPath, ip, apiPort) {
  try {
    const webappUrl = `https://${ip}:5173`;
    const webposUrl = `http://${ip}:3000`;
    const apiUrl = `https://${ip}:${apiPort}`;

    // SVG icons for visual polish
    const iconExternal = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>`;
    const iconGallery = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`;
    const iconCreditCard = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`;
    // New Capture (Camera) Icon
    const iconCapture = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>`;
    // New Optimus (Robot/Headset) Icon
    const iconRobot = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 0 0-4 4v.7a3 3 0 0 1-.3 1.3l-2.4 4c-.7 1.2.6 2.5 1.8 1.8l4-2.4c.6-.3 1.3-.3 1.8 0l4 2.4c1.2.7 2.5-.6 1.8-1.8l-2.4-4a3 3 0 0 1-.3-1.3V6a4 4 0 0 0-4-4z"/><path d="M12 17v4m-2 0h4"/></svg>`;


    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>FUCCS PhotoBooth - Local Dashboard</title>
  <style>
    :root {
      --bg: #030712;
      --surface: #111827;
      --border: rgba(255, 255, 255, 0.1);
      --border-hover: rgba(167, 139, 250, 0.3);
      --text-main: #F9FAFB;
      --text-muted: #9CA3AF;
      --accent-primary: #4F46E5;
      --accent-gradient: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%);
      --card-bg: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01));
      --btn-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: var(--bg);
      /* Exact background pattern from your CaptureStation.css */
      background-image: 
        radial-gradient(circle at 1px 1px, #374151 1px, transparent 0),
        radial-gradient(ellipse at top, rgba(79, 70, 229, 0.15) 0%, transparent 50%),
        radial-gradient(ellipse at bottom, rgba(167, 139, 250, 0.1) 0%, transparent 50%);
      background-size: 2rem 2rem, 100% 100%, 100% 100%;
      background-position: 0 0, center top, center bottom;
      background-attachment: fixed;
      color: var(--text-main);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }

    .wrap {
      width: 100%;
      max-width: 800px;
      padding: 40px 24px;
      animation: fadeIn 0.6s ease-out;
    }

    header {
      margin-bottom: 40px;
      text-align: center;
    }

    h1 {
      margin: 0 0 12px;
      font-size: 32px;
      font-weight: 700;
      letter-spacing: -0.02em;
      background: linear-gradient(to right, #fff, #9CA3AF);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .meta-pill {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 16px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 999px;
      color: var(--text-muted);
      font-family: monospace;
      font-size: 13px;
    }

    .meta-highlight {
      color: #A78BFA;
      font-weight: 600;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
    }

    /* Card styling matching .template-card */
    .card {
      background: var(--card-bg);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 32px 24px;
      backdrop-filter: blur(10px);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .card:hover {
      transform: translateY(-4px);
      border-color: var(--border-hover);
      box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.5);
      background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02));
    }

    .card-icon {
      width: 48px;
      height: 48px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      background: rgba(79, 70, 229, 0.1);
      color: #A78BFA;
      border: 1px solid rgba(79, 70, 229, 0.2);
    }

    .title {
      font-size: 20px;
      font-weight: 600;
      margin: 0 0 8px;
      color: var(--text-main);
    }

    .desc {
      color: var(--text-muted);
      font-size: 14px;
      line-height: 1.5;
      margin: 0 0 24px;
      flex-grow: 1;
    }

    /* Button styling matching .action-btn / .mode-btn */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 12px 24px;
      border-radius: 999px;
      background: var(--btn-bg);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: white;
      text-decoration: none;
      font-weight: 600;
      font-size: 14px;
      transition: all 0.2s ease;
      cursor: pointer;
    }

    .btn:hover {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.08) 100%);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      border-color: rgba(255,255,255,0.3);
    }

    .btn-primary {
      background: var(--accent-gradient);
      border: 1px solid rgba(167, 139, 250, 0.3);
      box-shadow: 0 4px 15px rgba(79, 70, 229, 0.3);
    }

    .btn-primary:hover {
      background: linear-gradient(135deg, #4338ca 0%, #6d28d9 100%);
      box-shadow: 0 6px 20px rgba(79, 70, 229, 0.4);
    }

    footer {
      margin-top: 48px;
      text-align: center;
    }

    .api-link {
      color: var(--text-muted);
      font-size: 13px;
      text-decoration: none;
      border-bottom: 1px dotted var(--text-muted);
      transition: color 0.2s;
    }
    
    .api-link:hover {
      color: #A78BFA;
      border-bottom-style: solid;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>FUCCS PhotoBooth Dashboard</h1>
      <div class="meta-pill">
        <span>Host IP:</span>
        <span class="meta-highlight">${ip}</span>
      </div>
    </header>

    <div class="grid">
      <div class="card">
        <div class="card-icon">
          ${iconGallery}
        </div>
        <p class="title">Gallery Station</p>
        <p class="desc">The main photo capture interface with animated backgrounds and filter processing.</p>
        <a class="btn btn-primary" href="${webappUrl}/gallery" target="_blank">
          Launch App ${iconExternal}
        </a>
      </div>
      <div class="card">
        <div class="card-icon">
          ${iconCapture}
        </div>
        <p class="title">Capture Station</p>
        <p class="desc">The main photo capture interface with animated backgrounds and filter processing.</p>
        <a class="btn btn-primary" href="${webappUrl}/capture" target="_blank">
          Launch App ${iconExternal}
        </a>
      </div>
      <div class="card">
        <div class="card-icon">
          ${iconRobot}
        </div>
        <p class="title">Optimus</p>
        <p class="desc">The main photo capture interface with animated backgrounds and filter processing.</p>
        <a class="btn btn-primary" href="${webappUrl}/facetest.html" target="_blank">
          Launch App ${iconExternal}
        </a>
      </div>

      <div class="card">
         <div class="card-icon">
          ${iconCreditCard}
        </div>
        <p class="title">Point of Sale</p>
        <p class="desc">Sales terminal for order management, printing queue, and revenue tracking.</p>
        <a class="btn" href="${webposUrl}" target="_blank">
          Launch POS ${iconExternal}
        </a>
      </div>
    </div>
  </div>
</body>
</html>`;

    await fsPromises.mkdir(path.dirname(outPath), { recursive: true });
    await fsPromises.writeFile(outPath, html, 'utf8');
    console.log(`Generated landing page: ${outPath}`);
  } catch (err) {
    throw new Error(`Failed to generate landing page: ${err.message}`);
  }
}

async function ensureDirExists(dir) {
  try {
    const stat = await fsPromises.stat(dir);
    return stat.isDirectory();
  } catch (e) {
    return false;
  }
}

async function findAvailablePort(startPort) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(startPort, () => {
      const port = server.address().port;
      server.close(() => {
        resolve(port);
      });
    });
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        resolve(findAvailablePort(startPort + 1));
      } else {
        resolve(startPort);
      }
    });
  });
}

async function updateCorsOrigins(appJsPath, ip, webappPort, webposPort) {
  try {
    let content = await fsPromises.readFile(appJsPath, 'utf8');

    // Define the new origins that should be present
    const newOrigins = [
      `https://${ip}:${webappPort}`,
      `http://${ip}:${webposPort}`,
    ];

    // Extract current origins from CORS config
    const corsMatch = content.match(/origin:\s*\[([\s\S]*?)\]/);
    if (!corsMatch) {
      console.warn('Could not find CORS origin array in app.js');
      return;
    }

    const originsArray = corsMatch[1];
    let originsSet = new Set();

    // Parse existing origins
    const originMatches = originsArray.match(/"([^"]+)"/g) || [];
    originMatches.forEach((match) => {
      originsSet.add(match.slice(1, -1)); // Remove quotes
    });

    // Add new origins if not already present
    let added = false;
    newOrigins.forEach((origin) => {
      if (!originsSet.has(origin)) {
        originsSet.add(origin);
        added = true;
      }
    });

    // Only update if new origins were added
    if (added) {
      const originsArray = Array.from(originsSet)
        .map((o) => `"${o}"`)
        .join(', ');

      const newCorsBlock = `origin: [${originsArray}]`;
      const oldCorsBlock = corsMatch[0];

      content = content.replace(oldCorsBlock, newCorsBlock);

      await fsPromises.writeFile(appJsPath, content, 'utf8');
      console.log(`Updated CORS origins in app.js`);
    }
  } catch (err) {
    console.warn(`Warning: Could not update CORS origins: ${err.message}`);
  }
}


async function main() {
  try {
    const root = process.cwd();
    const apiDir = path.join(root, 'FUCCS_PhotoBooth_API');
    const webappDir = path.join(root, 'FUCCS_PhotoBooth_WebApp');
    const webposDir = path.join(root, 'FUCCS_PhotoBooth_WebPOS');

    // validate project dirs
    if (!(await ensureDirExists(apiDir))) {
      console.error('\x1b[31m%s\x1b[0m', `Directory missing: ${apiDir}`);
      process.exit(1);
    }
    if (!(await ensureDirExists(webappDir))) {
      console.error('\x1b[31m%s\x1b[0m', `Directory missing: ${webappDir}`);
      process.exit(1);
    }
    if (!(await ensureDirExists(webposDir))) {
      console.error('\x1b[31m%s\x1b[0m', `Directory missing: ${webposDir}`);
      process.exit(1);
    }

    console.log('Detecting local IPv4 address...');
    const ip = await detectLocalIp();
    if (!ip) {
      console.error('\x1b[31m%s\x1b[0m', 'Unable to detect local IPv4 address.');
      process.exit(1);
    }

    console.log(`Detected IP: ${ip}`);

    // Find available port for API (starting at 8080)
    const apiPort = await findAvailablePort(8080);
    console.log(`API will run on port: ${apiPort}`);

    // Update .env files with correct keys for each project
    const apiEnv = path.join(apiDir, '.env');
    const webappEnv = path.join(webappDir, '.env');
    const webposEnv = path.join(webposDir, '.env');
    await updateEnvFile(apiEnv, ip, apiPort, 'BASE_URL');
    await updateEnvFile(webappEnv, ip, apiPort, 'VITE_API_URL');
    await updateEnvFile(webposEnv, ip, apiPort, 'VITE_API_URL');

    // Generate landing page into API `src` folder (app.js serves from __dirname)
    const landingPath = path.join(apiDir, 'src', 'index.html');
    await generateLandingPage(landingPath, ip, apiPort);

    // Update CORS origins in API app.js with detected IPs
    const appJsPath = path.join(apiDir, 'src', 'app.js');
    await updateCorsOrigins(appJsPath, ip, 5173, 3000);

    // Start concurrently
    console.log('Starting apps via concurrently...');
    let concurrentlyPkg;
    try {
      concurrentlyPkg = require('concurrently');
    } catch (e) {
      console.error('\x1b[31m%s\x1b[0m', 'Please run `npm install` in the repository root to install devDependencies (concurrently, internal-ip, open).');
      process.exit(1);
    }

    const commands = [
      { command: `npm start --prefix FUCCS_PhotoBooth_API -- --host ${ip} --port ${apiPort}`, name: 'API', prefixColor: 'cyan' },
      { command: `npm run dev --prefix FUCCS_PhotoBooth_WebApp -- --host ${ip}`, name: 'WebApp', prefixColor: 'green' },
      { command: `npm run dev --prefix FUCCS_PhotoBooth_WebPOS -- --host ${ip}`, name: 'WebPOS', prefixColor: 'magenta' },
    ];

    const concurrentlyOptions = {
      killOthers: ['failure', 'success'],
      restartTries: 0,
    };

    // Start processes
    const result = concurrentlyPkg(commands, concurrentlyOptions);

    // Open landing page in default browser
    try {
      const openPkg = require('open');
      // small delay to ensure dev servers spawn their output
      setTimeout(() => {
        // Open browser to the API server (which will serve the landing page)
        const apiUrlForBrowser = `https://${ip}:${apiPort}`;
        openPkg(apiUrlForBrowser).catch((err) => {
          console.warn('Could not auto-open browser:', err.message);
          console.log(`Please open manually: ${apiUrlForBrowser}`);
        });
      }, 2000);
    } catch (e) {
      console.warn('Optional package `open` not installed; please open manually: https://' + ip + ':' + apiPort);
    }

    // Wait for concurrently to finish
    if (result && result.result) {
      result.result.then(
        () => {
          process.exit(0);
        },
        (err) => {
          console.error('\x1b[31m%s\x1b[0m', 'Concurrently exited with an error:', err && err.message ? err.message : err);
          process.exit(1);
        }
      );
    } else {
      console.error('\x1b[31m%s\x1b[0m', 'Failed to start concurrently.');
      process.exit(1);
    }
  } catch (err) {
    console.error('\x1b[31m%s\x1b[0m', `Error: ${err.message}`);
    process.exit(1);
  }
}

main();
