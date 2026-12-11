import { BrowserWindow } from "electron"
import { join } from 'node:path'
import { fileURLToPath } from "node:url"

const currentDir = fileURLToPath(new URL('.', import.meta.url))

const createMainWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(currentDir, '../preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  win.removeMenu()

  win.webContents.openDevTools({ mode: 'detach' })

  if (process.env.VITE_DEV_SERVER_URL) {
    void win.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    void win.loadFile(join(currentDir, '../dist-renderer/index.html'))
  }

  return win
}

export default createMainWindow