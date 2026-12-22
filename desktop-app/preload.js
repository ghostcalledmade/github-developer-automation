const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("assistant", {
  chat: (payload) => ipcRenderer.invoke("ai:chat", payload),
  fix: (payload) => ipcRenderer.invoke("ai:fix", payload),
  chooseWorkspace: () => ipcRenderer.invoke("workspace:choose"),
  readFile: (relativePath) => ipcRenderer.invoke("workspace:read-file", relativePath),
  applyFix: (payload) => ipcRenderer.invoke("workspace:apply-fix", payload),
  runDeploy: (payload) => ipcRenderer.invoke("deploy:run", payload)
});
