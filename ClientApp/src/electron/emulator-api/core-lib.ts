import { app } from 'electron'
import { join } from 'node:path'
import { existsSync } from 'node:fs'
import koffi from 'koffi'

function nativeBinaryPath() {
  return app.isPackaged
    ? join(process.resourcesPath, 'native', 'NNNES.Emulator.Core.dll')
    : join(app.getAppPath(), 'native', 'NNNES.Emulator.Core.dll')
}

const binaryPath = nativeBinaryPath()
if (!existsSync(binaryPath))  { 
    throw new Error(`Native emulator DLL not found: ${binaryPath}`)
}

const nativeLibrary = koffi.load(binaryPath)

export default nativeLibrary;
