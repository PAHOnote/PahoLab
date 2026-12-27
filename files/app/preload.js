// 화면에서 쓸 수 있는 기능만 골라 건네는 다리
const { contextBridge, ipcRenderer } = require('electron'); const call = (c, ...a) => ipcRenderer.invoke(c, ...a);
contextBridge.exposeInMainWorld('host', {
  read: n => call('data:read', n), write: (n, t) => call('data:write', n, t), append: (n, l) => call('data:append', n, l), list: d => call('data:list', d),
  modules: () => call('modules:list'), onModulesChanged: f => ipcRenderer.on('modules:changed', () => f()), logError: m => call('log:error', String(m)),
  ai: { providers: () => call('ai:providers'), setKey: (i, k) => call('ai:setKey', i, k), models: (i, b) => call('ai:models', i, b), chat: o => call('ai:chat', o) },
  pdf: o => call('pdf:save', o), open: w => call('shell:open', w), copy: t => call('clip:write', t), info: () => call('app:info'),
  backup: { status: d => call('backup:status', d), auto: (d, f) => call('backup:auto', d, f), dir: () => call('backup:dir'), file: () => call('backup:file'), pick: () => call('backup:pick'), restore: () => call('backup:restore') }, inbox: { list: () => call('inbox:list'), read: n => call('inbox:read', n), done: n => call('inbox:done', n) },
  update: { check: () => call('update:check'), apply: () => call('update:apply') }, theme: t => call('theme:set', t),
});
