const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('emulator', {
  load: () => ipcRenderer.invoke('emulator:load'),
  stop: () => ipcRenderer.invoke('emulator:stop'),
  onFrame: (callback) => {
    const listener = (_event, frame) => callback(frame)
    ipcRenderer.on('emulator:frame', listener)
    return () => ipcRenderer.removeListener('emulator:frame', listener)
  },
})
