const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("node:path");
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");

let workspace = null;
function createWindow() {
  const win = new BrowserWindow({
    width: 1180, height: 820, minWidth: 800, minHeight: 620,
    backgroundColor: "#0b1020",
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile("index.html");
}
function insideWorkspace(filePath) {
  if (!workspace) throw new Error("আগে একটি project folder নির্বাচন করুন।");
  const full = path.resolve(workspace, filePath);
  if (full !== workspace && !full.startsWith(workspace + path.sep)) throw new Error("Workspace-এর বাইরের ফাইল অনুমোদিত নয়।");
  return full;
}
async function askAI({ prompt, endpoint, apiKey, model }) {
  if (!endpoint || !apiKey || !model) throw new Error("Settings-এ API URL, API key এবং model দিন।");
  const response = await fetch(endpoint.replace(/\/$/, "") + "/chat/completions", {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }] })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.message || `AI request failed (${response.status})`);
  return data.choices?.[0]?.message?.content || "";
}
ipcMain.handle("workspace:choose", async () => {
  const result = await dialog.showOpenDialog({ properties: ["openDirectory"] });
  if (result.canceled || !result.filePaths[0]) return null;
  workspace = await fs.realpath(result.filePaths[0]);
  return workspace;
});
ipcMain.handle("workspace:read-file", async (_event, relativePath) => {
  const target = insideWorkspace(relativePath);
  const real = await fs.realpath(target);
  if (!real.startsWith(workspace + path.sep)) throw new Error("Workspace-এর বাইরের ফাইল অনুমোদিত নয়।");
  const stat = await fs.stat(real);
  if (!stat.isFile() || stat.size > 500000) throw new Error("শুধু 500 KB-এর কম regular text file সমর্থিত।");
  return { content: await fs.readFile(real, "utf8"), path: relativePath };
});
ipcMain.handle("workspace:apply-fix", async (_event, { relativePath, content }) => {
  const target = insideWorkspace(relativePath);
  const real = await fs.realpath(target);
  if (!real.startsWith(workspace + path.sep)) throw new Error("Workspace-এর বাইরের ফাইল অনুমোদিত নয়।");
  const stat = await fs.stat(real);
  if (!stat.isFile()) throw new Error("নির্বাচিত path একটি ফাইল নয়।");
  if (typeof content !== "string" || Buffer.byteLength(content, "utf8") > 500000) throw new Error("নতুন ফাইলের আকার 500 KB-এর মধ্যে হতে হবে।");
  const backup = real + ".bak-" + Date.now();
  await fs.copyFile(real, backup);
  await fs.writeFile(real, content, "utf8");
  return { backup };
});
ipcMain.handle("ai:chat", async (_event, args) => askAI({ ...args, prompt: args.message }));
ipcMain.handle("ai:fix", async (_event, args) => askAI({
  ...args,
  prompt: "You are a careful senior software engineer. Return ONLY the complete corrected file contents, with no markdown fences or explanation. Preserve unrelated behavior.\n\nUser request:\n" + args.instruction + "\n\nFile: " + args.filePath + "\n\nCurrent file contents:\n" + args.content
}));
ipcMain.handle("deploy:run", async (_event, { script }) => {
  if (!workspace) throw new Error("আগে project folder নির্বাচন করুন।");
  if (!/^[a-zA-Z0-9:_-]{1,64}$/.test(script)) throw new Error("Invalid npm script name.");
  const pkg = JSON.parse(await fs.readFile(path.join(workspace, "package.json"), "utf8"));
  if (!pkg.scripts || !Object.prototype.hasOwnProperty.call(pkg.scripts, script)) throw new Error("এই npm script package.json-এ পাওয়া যায়নি।");
  return await new Promise((resolve) => {
    const child = process.platform === "win32"
      ? spawn(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", "npm.cmd run " + script], { cwd: workspace, windowsHide: true })
      : spawn("npm", ["run", script], { cwd: workspace, shell: false, windowsHide: true });
    let output = "";
    child.stdout.on("data", chunk => { output += chunk.toString(); });
    child.stderr.on("data", chunk => { output += chunk.toString(); });
    child.on("error", err => resolve({ success: false, output: output + "\n" + err.message }));
    child.on("close", code => resolve({ success: code === 0, code, output }));
  });
});
app.whenReady().then(() => { createWindow(); app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); }); });
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
