// 화면에서 쓸 수 있는 기능만 골라 건네는 다리
const { contextBridge, ipcRenderer } = require('electron'); const call = (c, ...a) => ipcRenderer.invoke(c, ...a);
contextBridge.exposeInMainWorld('host', {
  read: n => call('data:read', n), write: (n, t) => call('data:write', n, t), append: (n, l) => call('data:append', n, l), list: d => call('data:list', d),
  modules: () => call('modules:list'), onModulesChanged: f => ipcRenderer.on('modules:changed', () => f()), logError: m => call('log:error', String(m)),
  ai: { providers: () => call('ai:providers'), setKey: (i, k) => call('ai:setKey', i, k), models: (i, b) => call('ai:models', i, b), chat: o => call('ai:chat', o) },
  pdf: o => call('pdf:save', o), open: w => call('shell:open', w), copy: t => call('clip:write', t), info: () => call('app:info'), update: { check: () => call('update:check'), apply: () => call('update:apply') }, theme: t => call('theme:set', t),
});
