import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  printer: {
    getPrinter: () => ipcRenderer.invoke('printer:list'),
    print: (data: string) => ipcRenderer.invoke('printer:print', data)
  }
});