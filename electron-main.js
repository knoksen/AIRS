import { app, BrowserWindow } from 'electron';
import path from 'path';
import fs from 'fs';
import { pathToFileURL } from 'url';

const serverUrl = 'http://localhost:3000';

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  win.loadURL(serverUrl);
}

const { request } = await import('node:http');

async function startServer() {
  const serverScript = path.join(process.cwd(), 'dist', 'server.cjs');
  if (!fs.existsSync(serverScript)) {
    console.error('Server bundle not found. Run `npm run dist` before launching Electron.');
    app.quit();
    return;
  }

  process.env.NODE_ENV = 'production';

  try {
    await import(pathToFileURL(serverScript).href);
  } catch (error) {
    console.error('Failed to launch backend server:', error);
    app.quit();
    return;
  }

  const maxRetries = 15;
  const retryDelayMs = 500;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      await new Promise((resolve, reject) => {
        const req = request(serverUrl, { method: 'GET', timeout: 2000 }, (res) => {
          res.resume();
          resolve(undefined);
        });
        req.on('error', reject);
        req.on('timeout', () => {
          req.destroy(new Error('timeout'));
        });
        req.end();
      });
      return;
    } catch (err) {
      await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
    }
  }

  console.warn('Server did not start within expected time. Opening window anyway.');
}

app.on('ready', async () => {
  await startServer();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
