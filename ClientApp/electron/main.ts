import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'

const require = createRequire(import.meta.url)
const FRAME_WIDTH = 256
const FRAME_HEIGHT = 240
const FRAME_BYTES = FRAME_WIDTH * FRAME_HEIGHT * 4

type EmulatorApi = {
  CreateInstance(): bigint
  DestroyInstance(nes: bigint): void
  SetCartridge(nes: bigint, cartridge: bigint): void
  Clock(nes: bigint): void
  GetFrameHandle(nes: bigint): bigint
  IsFrameReady(nes: bigint): number
}
type CartridgeApi = {
  LoadINes(bytes: Buffer, length: number): bigint
}

declare global {
  interface Window {
    emulator: {
      load: () => Promise<boolean>
      stop: () => Promise<void>
      onFrame: (callback: (frame: ArrayBuffer) => void) => () => void
    }
  }
}

let emulator: EmulatorApi | undefined
let nes: bigint | undefined
let frameTimer: NodeJS.Timeout | undefined

function stopEmulator() {
  if (frameTimer) clearInterval(frameTimer)
  frameTimer = undefined
  if (nes !== undefined) emulator?.DestroyInstance(nes)
  nes = undefined
}

function nativeBinaryPath() {
  return app.isPackaged
    ? join(process.resourcesPath, 'native', 'NNNES.Emulator.Core.dll')
    : join(app.getAppPath(), 'native', 'NNNES.Emulator.Core.dll')
}

const currentDir = fileURLToPath(new URL('.', import.meta.url))

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(currentDir, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  win.on('closed', stopEmulator)

  win.removeMenu()

  if (process.env.VITE_DEV_SERVER_URL) {
    void win.loadURL(process.env.VITE_DEV_SERVER_URL)
    void win.webContents.openDevTools({ mode: 'detach' })
    win.webContents.on('before-input-event', (_event, input) => {
      if (input.type === 'keyDown' && input.key === 'F12') {
        if (win.webContents.isDevToolsOpened()) win.webContents.closeDevTools()
        else win.webContents.openDevTools({ mode: 'detach' })
      }
    })
  } else {
    void win.loadFile(join(currentDir, '../../dist-renderer/index.html'))
  }
}

ipcMain.handle('emulator:load', async (event) => {
  const result = await dialog.showOpenDialog({
    title: 'Open NES ROM',
    properties: ['openFile'],
    filters: [{ name: 'NES ROM', extensions: ['nes'] }],
  })
  if (result.canceled || result.filePaths.length === 0) return false

  const { filePaths } = result
  const romPath = filePaths[0]

  const binaryPath = nativeBinaryPath()
  if (!existsSync(binaryPath)) throw new Error(`Native emulator DLL not found: ${binaryPath}`)

  stopEmulator()
  const ffi = require('koffi')
  const nativeLibrary = ffi.load(binaryPath)
  emulator = nativeLibrary.func({
    CreateInstance: 'uintptr_t CreateInstance() __cdecl',
    DestroyInstance: 'void DestroyInstance(uintptr_t nes) __cdecl',
    Clock: 'void Clock(uintptr_t nes) __cdecl',
    GetFrameHandle: 'uintptr_t GetFrameHandle(uintptr_t nes) __cdecl',
    IsFrameReady: 'bool IsFrameReady(uintptr_t nes) __cdecl',
    SetCartridge: 'void SetCartridge(uintptr_t nes, uintptr_t cartridge) __cdecl',
  }) as EmulatorApi

  const cartridgeApi = nativeLibrary.func({
    LoadINes: 'uintptr_t LoadINes(const uint8_t * bytes, uint32_t length) __cdecl',
  }) as CartridgeApi
  nes = emulator.CreateInstance()
  const romBytes = readFileSync(romPath)
  const cartridge = cartridgeApi.LoadINes(romBytes, romBytes.byteLength)
  if (cartridge === 0n) {
    stopEmulator()
    throw new Error('Could not load the selected ROM.')
  }
  emulator.SetCartridge(nes, cartridge)

  const memory = ffi
  let accumulator = 0
  let lastTime = performance.now()
  let lastFrameTime = lastTime
  const cyclesPerSecond = 5_369_318
  frameTimer = setInterval(() => {
    if (nes === undefined || !emulator) return
    const now = performance.now()
    accumulator += Math.min((now - lastTime) / 1000, 0.25) * cyclesPerSecond
    lastTime = now
    let cycles = Math.min(Math.floor(accumulator), 50_000)
    accumulator -= cycles
    while (cycles-- > 0) emulator.Clock(nes)
    if (emulator.IsFrameReady(nes) && now - lastFrameTime >= 15) {
      lastFrameTime = now
      const source = emulator.GetFrameHandle(nes)
      const frame = Buffer.from(memory.decode(source, 'uint8_t', FRAME_BYTES))
      event.sender.send('emulator:frame', frame.buffer.slice(frame.byteOffset, frame.byteOffset + frame.byteLength))
    }
  }, 16)
  return true
})

ipcMain.handle('emulator:stop', () => stopEmulator())

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  stopEmulator()
  if (process.platform !== 'darwin') app.quit()
})
