const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Save file via native dialog
  saveFile: (content) => ipcRenderer.invoke('save-file', content),

  // Write to clipboard natively
  writeClipboard: (text) => ipcRenderer.invoke('write-clipboard', text),

  // Listen for menu commands → renderer
  onLoadFile:    (cb) => ipcRenderer.on('load-file',    (_, v) => cb(v)),
  onRequestSave: (cb) => ipcRenderer.on('request-save', () => cb()),
  onSetMode:     (cb) => ipcRenderer.on('set-mode',     (_, v) => cb(v)),
  onSwapMode:    (cb) => ipcRenderer.on('swap-mode',    () => cb()),
  onCopyOutput:  (cb) => ipcRenderer.on('copy-output',  () => cb()),
  onClearAll:    (cb) => ipcRenderer.on('clear-all',    () => cb()),
});
