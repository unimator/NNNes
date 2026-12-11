import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { createRequire } from 'node:module'
import {  readFileSync } from 'node:fs'
import emulatorApi from './emulator-api/emulator-api.ts'
import cartridgeApi from './emulator-api/cartridge-api.ts'
import createMainWindow from './windows/main-window.ts'
import registerSessionHandlers from './emulator/session.ts'

const require = createRequire(import.meta.url)
const FRAME_WIDTH = 256
const FRAME_HEIGHT = 240
const FRAME_BYTES = FRAME_WIDTH * FRAME_HEIGHT * 4

let mainWindow: BrowserWindow | null = null

// ipcMain.handle('emulator:load', async (event) => {
//   const result = await dialog.showOpenDialog({
//     title: 'Open NES ROM',
//     properties: ['openFile'],
//     filters: [{ name: 'NES ROM', extensions: ['nes'] }],
//   })
//   if (result.canceled || result.filePaths.length === 0) return false

//   const { filePaths } = result
//   const romPath = filePaths[0]

//   stopEmulator()
//   const ffi = require('koffi')

//   nes = emulatorApi.CreateInstance()
//   const romBytes = readFileSync(romPath)
//   const cartridge = cartridgeApi.LoadINes(romBytes, romBytes.byteLength)
//   if (cartridge === 0n) {
//     stopEmulator()
//     throw new Error('Could not load the selected ROM.')
//   }
//   emulatorApi.SetCartridge(nes, cartridge)

//   const memory = ffi
//   let accumulator = 0
//   let lastTime = performance.now()
//   let lastFrameTime = lastTime
//   const cyclesPerSecond = 5_369_318
//   frameTimer = setInterval(() => {
//     if (nes === undefined || !emulatorApi) return
//     const now = performance.now()
//     accumulator += Math.min((now - lastTime) / 1000, 0.25) * cyclesPerSecond
//     lastTime = now
//     let cycles = Math.min(Math.floor(accumulator), 50_000)
//     accumulator -= cycles
//     while (cycles-- > 0) emulatorApi.Clock(nes)
//     if (emulatorApi.IsFrameReady(nes) && now - lastFrameTime >= 15) {
//       lastFrameTime = now
//       const source = emulatorApi.GetFrameHandle(nes)
//       const frame = Buffer.from(memory.decode(source, 'uint8_t', FRAME_BYTES))
//       event.sender.send('emulator:frame', frame.buffer.slice(frame.byteOffset, frame.byteOffset + frame.byteLength))
//     }
//   }, 16)
//   return true
// })

// ipcMain.handle('emulator:stop', () => stopEmulator())


app.whenReady().then(() => {
  registerSessionHandlers();
  mainWindow = createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
  })

   mainWindow.on('closed', () => {
    mainWindow = null
  })

})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
