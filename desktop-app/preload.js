const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("assistant", {
  chat: (payload) => ipcRenderer.invoke("ai:chat", payload)
});
