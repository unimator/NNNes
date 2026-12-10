import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('emulator', {
  load: () => ipcRenderer.invoke('emulator:load') as Promise<boolean>,
  stop: () => ipcRenderer.invoke('emulator:stop') as Promise<void>,
  onFrame: (callback: (frame: ArrayBuffer) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, frame: ArrayBuffer) => callback(frame)
    ipcRenderer.on('emulator:frame', listener)
    return () => ipcRenderer.removeListener('emulator:frame', listener)
  },
})
