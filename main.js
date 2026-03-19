const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;

const automation = require('./automation');

const SCRIPTS_FILE = path.join(app.getPath('userData'), 'scripts.json');

let mainWindow;
let scheduledJobs = {};

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 900,
    minWidth: 900,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    title: 'AutoKeyflow - Desktop Automation'
  });

  mainWindow.loadFile('index.html');
  
  // Hide menu bar (File, Edit, etc.)
  mainWindow.setMenuBarVisibility(false);
  mainWindow.setMenu(null);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Script management API
async function initScriptsFile() {
  try {
    await fs.access(SCRIPTS_FILE);
  } catch {
    await fs.writeFile(SCRIPTS_FILE, JSON.stringify([], null, 2));
  }
}

ipcMain.handle('get-scripts', async () => {
  await initScriptsFile();
  const data = await fs.readFile(SCRIPTS_FILE, 'utf8');
  return JSON.parse(data);
});

ipcMain.handle('save-script', async (event, script) => {
  await initScriptsFile();
  const data = await fs.readFile(SCRIPTS_FILE, 'utf8');
  const scripts = JSON.parse(data);
  
  if (script.id) {
    const index = scripts.findIndex(s => s.id === script.id);
    if (index !== -1) {
      scripts[index] = { 
        ...scripts[index], 
        ...script, 
        updatedAt: new Date().toISOString() 
      };
    }
  } else {
    script.id = Date.now().toString();
    script.createdAt = new Date().toISOString();
    script.updatedAt = script.createdAt;
    scripts.push(script);
  }
  
  await fs.writeFile(SCRIPTS_FILE, JSON.stringify(scripts, null, 2));
  return script;
});

ipcMain.handle('delete-script', async (event, id) => {
  await initScriptsFile();
  const data = await fs.readFile(SCRIPTS_FILE, 'utf8');
  let scripts = JSON.parse(data);
  scripts = scripts.filter(s => s.id !== id);
  await fs.writeFile(SCRIPTS_FILE, JSON.stringify(scripts, null, 2));
  return { success: true };
});

// Execute script
ipcMain.handle('execute-script', async (event, steps) => {
  try {
    // 读取所有任务，用于支持调用子任务
    await initScriptsFile();
    const data = await fs.readFile(SCRIPTS_FILE, 'utf8');
    const allScripts = JSON.parse(data);
    
    await automation.executeSteps(steps, (step, index, total) => {
      if (mainWindow) {
        mainWindow.webContents.send('execution-progress', { step, index, total });
      }
    }, allScripts);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Test functions
ipcMain.handle('test-key', async (event, key) => {
  try {
    await automation.pressKey(key);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('test-text', async (event, text) => {
  try {
    await automation.typeText(text);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('test-paste', async (event, text) => {
  try {
    await automation.pasteText(text);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Get mouse position
ipcMain.handle('get-mouse-position', async () => {
  try {
    const pos = await automation.getMousePosition();
    return { success: true, position: pos };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Scheduled tasks
ipcMain.handle('schedule-script', async (event, scriptId, schedule) => {
  try {
    // 先立即执行一次
    const data = await fs.readFile(SCRIPTS_FILE, 'utf8');
    const scripts = JSON.parse(data);
    const script = scripts.find(s => s.id === scriptId);
    
    if (script && mainWindow) {
      // 立即执行第一次
      mainWindow.webContents.send('scheduled-execution', { scriptName: script.name });
      await automation.executeSteps(script.steps, null, scripts);
      
      // 然后设置定时循环
      await automation.scheduleScript(scriptId, schedule, async () => {
        const freshData = await fs.readFile(SCRIPTS_FILE, 'utf8');
        const freshScripts = JSON.parse(freshData);
        const freshScript = freshScripts.find(s => s.id === scriptId);
        if (freshScript && mainWindow) {
          mainWindow.webContents.send('scheduled-execution', { scriptName: freshScript.name });
          await automation.executeSteps(freshScript.steps, null, freshScripts);
        }
      });
      scheduledJobs[scriptId] = true;
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('cancel-schedule', async (event, scriptId) => {
  try {
    automation.cancelSchedule(scriptId);
    delete scheduledJobs[scriptId];
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 查询正在运行的定时任务
ipcMain.handle('get-scheduled-tasks', () => {
  return Object.keys(scheduledJobs);
});

// Confirm dialog
ipcMain.handle('show-confirm', async (event, message) => {
  if (!mainWindow) return false;
  
  const result = await dialog.showMessageBox(mainWindow, {
    type: 'question',
    buttons: ['取消', '确认'],
    defaultId: 0,
    title: '确认',
    message: message,
    cancelId: 0
  });
  
  return result.response === 1;
});