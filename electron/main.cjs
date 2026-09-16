// Electron main process. Kept as CommonJS (.cjs) deliberately: the rest of
// the project is `"type": "module"`, but mixing ESM top-level imports with
// "set an env var, then load the server" ordering is fragile (static
// imports are hoisted above everything else in the file). Spawning the
// server as a child process — the same way `npm run dev` already does via
// `concurrently` — sidesteps that entirely and needs no ESM/CJS interop.
const { app, BrowserWindow } = require('electron')
const path = require('node:path')
const http = require('node:http')
const { spawn } = require('node:child_process')

const PORT = 4001
const HEALTH_URL = `http://localhost:${PORT}/api/tracker`

let serverProcess = null
let mainWindow = null

function getServerScriptPath() {
  // Packaged (asar disabled — see package.json "build".asar): app files
  // live as plain files under resources/app, not inside an archive.
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'app', 'server', 'index.js')
  }
  return path.join(__dirname, '..', 'server', 'index.js')
}

function getDataDir() {
  // Personal data must live outside the install directory: on Windows
  // that folder is typically under Program Files (not writable without
  // elevation) and gets wiped/replaced on every app update either way.
  return path.join(app.getPath('userData'), 'data')
}

function startServer() {
  serverProcess = spawn(process.execPath, [getServerScriptPath()], {
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: '1', // run the bundled Electron binary as plain Node — no separate Node.js install required
      PORT: String(PORT),
      DATA_DIR: getDataDir(),
    },
    stdio: 'inherit',
  })
}

function waitForServer(timeoutMs = 10000) {
  const startedAt = Date.now()
  return new Promise((resolve, reject) => {
    const check = () => {
      http
        .get(HEALTH_URL, (res) => {
          res.resume()
          resolve()
        })
        .on('error', () => {
          if (Date.now() - startedAt > timeoutMs) {
            reject(new Error('Server did not start in time'))
            return
          }
          setTimeout(check, 200)
        })
    }
    check()
  })
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    },
  })
  mainWindow.loadURL(`http://localhost:${PORT}`)
}

app.whenReady().then(async () => {
  startServer()
  try {
    await waitForServer()
  } catch (err) {
    console.error(err)
  }
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

function stopServer() {
  if (serverProcess) {
    serverProcess.kill()
    serverProcess = null
  }
}

app.on('window-all-closed', () => {
  stopServer()
  if (process.platform !== 'darwin') app.quit()
})

app.on('before-quit', stopServer)
