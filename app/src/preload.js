const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('mate', { onView: (f) => ipcRenderer.on('view', (_e, v) => f(v)), onProgress: (f) => ipcRenderer.on('progress', (_e, v) => f(v)),
  act: (a, v) => ipcRenderer.send('act', a, v), ask: (n, a) => ipcRenderer.invoke('ask', n, a) });
