const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // 脚本管理
  getScripts: () => ipcRenderer.invoke('get-scripts'),
  saveScript: (script) => ipcRenderer.invoke('save-script', script),
  deleteScript: (id) => ipcRenderer.invoke('delete-script', id),
  
  // 执行控制
  executeScript: (steps) => ipcRenderer.invoke('execute-script', steps),
  testKey: (key) => ipcRenderer.invoke('test-key', key),
  testText: (text) => ipcRenderer.invoke('test-text', text),
  testPaste: (text) => ipcRenderer.invoke('test-paste', text),
  getMousePosition: () => ipcRenderer.invoke('get-mouse-position'),
  
  // 定时任务
  scheduleScript: (scriptId, schedule) => ipcRenderer.invoke('schedule-script', scriptId, schedule),
  cancelSchedule: (scriptId) => ipcRenderer.invoke('cancel-schedule', scriptId),
  getScheduledTasks: () => ipcRenderer.invoke('get-scheduled-tasks'),
  
  // 对话框
  showConfirm: (message) => ipcRenderer.invoke('show-confirm', message),
  
  // 事件监听
  onExecutionProgress: (callback) => ipcRenderer.on('execution-progress', callback),
  onScheduledExecution: (callback) => ipcRenderer.on('scheduled-execution', callback),
  
  // 移除监听
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});