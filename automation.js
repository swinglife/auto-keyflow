const { keyboard, Key, mouse, Button, Point } = require('@nut-tree/nut-js');
const cron = require('node-cron');
const { clipboard } = require('electron');

// 按键映射表
const keyMap = {
  'enter': Key.Enter,
  'return': Key.Enter,
  'esc': Key.Escape,
  'escape': Key.Escape,
  'tab': Key.Tab,
  'space': Key.Space,
  'backspace': Key.Backspace,
  'delete': Key.Delete,
  'del': Key.Delete,
  'up': Key.Up,
  'down': Key.Down,
  'left': Key.Left,
  'right': Key.Right,
  'home': Key.Home,
  'end': Key.End,
  'pageup': Key.PageUp,
  'pagedown': Key.PageDown,
  'ctrl': Key.LeftControl,
  'control': Key.LeftControl,
  'alt': Key.LeftAlt,
  'shift': Key.LeftShift,
  'win': Key.LeftWin,
  'cmd': Key.LeftCommand,
  'command': Key.LeftCommand,
  'f1': Key.F1, 'f2': Key.F2, 'f3': Key.F3,
  'f4': Key.F4, 'f5': Key.F5, 'f6': Key.F6,
  'f7': Key.F7, 'f8': Key.F8, 'f9': Key.F9,
  'f10': Key.F10, 'f11': Key.F11, 'f12': Key.F12,
};

// 字母 A-Z
for (let i = 65; i <= 90; i++) {
  const letter = String.fromCharCode(i);
  const lowerLetter = letter.toLowerCase();
  keyMap[lowerLetter] = Key[letter];
}

// 数字 0-9
for (let i = 0; i <= 9; i++) {
  keyMap[i.toString()] = Key[`Num${i}`];
}

let scheduledTasks = {};

/**
 * 睡眠延时
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 解析按键字符串
 */
function parseKeys(keyStr) {
  const parts = keyStr.toLowerCase().split(/[+-]/).map(s => s.trim());
  const keys = [];
  
  for (const part of parts) {
    if (keyMap[part]) {
      keys.push(keyMap[part]);
    } else if (part.length === 1) {
      // 单字符
      if (keyMap[part]) {
        keys.push(keyMap[part]);
      }
    }
  }
  
  return keys;
}

/**
 * 执行单个按键或组合键
 */
async function pressKey(keyStr) {
  const keys = parseKeys(keyStr);
  
  if (keys.length === 0) {
    throw new Error(`无法解析按键: ${keyStr}`);
  }

  try {
    if (keys.length === 1) {
      await keyboard.pressKey(keys[0]);
      await keyboard.releaseKey(keys[0]);
    } else {
      // 组合键：依次按下，然后依次释放
      for (let i = 0; i < keys.length; i++) {
        await keyboard.pressKey(keys[i]);
      }
      for (let i = keys.length - 1; i >= 0; i--) {
        await keyboard.releaseKey(keys[i]);
      }
    }
  } catch (error) {
    throw error;
  }
}

/**
 * 输入文本
 */
async function typeText(text) {
  try {
    await keyboard.type(text);
  } catch (error) {
    throw error;
  }
}

/**
 * 粘贴文本（先写入剪贴板，再执行Ctrl+V）
 */
async function pasteText(text) {
  try {
    // 写入剪贴板
    clipboard.writeText(text);
    
    // 执行 Ctrl+V 粘贴
    await keyboard.pressKey(Key.LeftControl);
    await keyboard.pressKey(Key.V);
    await keyboard.releaseKey(Key.V);
    await keyboard.releaseKey(Key.LeftControl);
  } catch (error) {
    throw error;
  }
}

/**
 * 获取鼠标位置
 */
async function getMousePosition() {
  try {
    const position = await mouse.getPosition();
    return { x: position.x, y: position.y };
  } catch (error) {
    console.error('[Mouse] Failed to get position:', error.message);
    return { x: 0, y: 0 };
  }
}

/**
 * 鼠标移动和点击（平滑轨迹移动）
 * @param {string} value - 格式: "coordType,x,y,action" 如 "relative,100,50,click" 或 "abs,100,200,click"
 * action: click(左键单击), dblclick(左键双击), rclick(右键单击), rdblclick(右键双击), none(无动作)
 */
async function mouseMove(value) {
  const parts = value.split(',').map(s => s.trim());
  
  // 解析格式: coordType,x,y,action
  const coordType = parts[0] || 'relative';
  const x = parseInt(parts[1]);
  const y = parseInt(parts[2]);
  const action = parts[3] || 'none';
  
  if (isNaN(x) || isNaN(y)) {
    throw new Error(`无效的坐标: ${value}`);
  }
  
  // 获取当前鼠标位置
  const currentPos = await mouse.getPosition();
  
  // 计算目标位置
  let targetX, targetY;
  if (coordType === 'abs') {
    // 绝对坐标
    targetX = x;
    targetY = y;
  } else {
    // 相对移动：从当前位置移动dx,dy
    targetX = currentPos.x + x;
    targetY = currentPos.y + y;
  }
  
  // 计算距离
  const distance = Math.sqrt(Math.pow(targetX - currentPos.x, 2) + Math.pow(targetY - currentPos.y, 2));
  
  // 根据距离计算移动步数和速度
  // 每步移动约 10-20 像素，确保平滑但不太慢
  const stepSize = 15;
  const steps = Math.max(1, Math.ceil(distance / stepSize));
  const stepDelay = 10; // 每步延迟 10ms
  
  // 平滑移动（使用直线插值）
  for (let i = 1; i <= steps; i++) {
    const progress = i / steps;
    const newX = Math.round(currentPos.x + (targetX - currentPos.x) * progress);
    const newY = Math.round(currentPos.y + (targetY - currentPos.y) * progress);
    
    await mouse.move([{ x: newX, y: newY }]);
    
    // 最后一步不需要延迟
    if (i < steps) {
      await sleep(stepDelay);
    }
  }
  
  // 执行动作
  switch (action) {
    case 'click':
      await mouse.click(Button.LEFT);
      break;
    case 'dblclick':
      await mouse.click(Button.LEFT);
      await sleep(100);
      await mouse.click(Button.LEFT);
      break;
    case 'rclick':
      await mouse.click(Button.RIGHT);
      break;
    case 'rdblclick':
      await mouse.click(Button.RIGHT);
      await sleep(100);
      await mouse.click(Button.RIGHT);
      break;
    case 'none':
    default:
      break;
  }
}

/**
 * 执行脚本步骤
 * @param {Array} steps - 步骤列表
 * @param {Function} onProgress - 进度回调
 * @param {Array} allTasks - 所有可用任务列表（用于调用子任务）
 */
async function executeSteps(steps, onProgress, allTasks = []) {
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    
    if (onProgress) {
      onProgress(step, i, steps.length);
    }

    try {
      switch (step.type) {
        case 'hotkey':
        case 'key':
          await pressKey(step.value);
          break;
        
        case 'text':
        case 'type':
          await typeText(step.value);
          break;
        
        case 'paste':
          await pasteText(step.value);
          break;
        
        case 'mouse':
          await mouseMove(step.value);
          break;
        
        case 'delay':
        case 'sleep':
        case 'wait':
          const delayMs = parseInt(step.value) || 1000;
          await sleep(delayMs);
          break;
        
        case 'task':
          // 调用已有任务
          if (step.value) {
            const targetTask = allTasks.find(t => t.id === step.value);
            if (targetTask && targetTask.steps) {
              // 递归执行子任务
              await executeSteps(targetTask.steps, onProgress, allTasks);
            }
          }
          break;
        
        default:
          break;
      }
    } catch (error) {
      throw error;
    }
  }
}

/**
 * 将时间格式转换为 cron 表达式
 * @param {string} schedule - 格式: "数值 单位"，如 "5 second"
 * @returns {string} - cron 表达式
 */
function convertToCron(schedule) {
  const parts = schedule.split(' ');
  if (parts.length < 2) {
    // 如果已经是 cron 表达式，直接返回（兼容旧数据）
    return schedule;
  }
  
  const value = parseInt(parts[0]);
  const unit = parts[1];
  
  if (!value || value < 1) {
    throw new Error('无效的定时数值');
  }
  
  // 转换为 cron 表达式
  switch (unit) {
    case 'second':
      // 每 N 秒: */N * * * * *
      return `*/${value} * * * * *`;
    case 'minute':
      // 每 N 分钟: */N * * * *
      return `*/${value} * * * *`;
    case 'hour':
      // 每 N 小时: 0 */N * * *
      return `0 */${value} * * *`;
    case 'day':
      // 每 N 天: 0 0 */N * *
      return `0 0 */${value} * *`;
    default:
      // 兼容旧格式，直接返回
      return schedule;
  }
}

/**
 * 设置定时任务
 */
async function scheduleScript(scriptId, schedule, callback) {
  // 取消已有任务
  if (scheduledTasks[scriptId]) {
    scheduledTasks[scriptId].stop();
    delete scheduledTasks[scriptId];
  }

  // 转换为 cron 表达式
  const cronExpression = convertToCron(schedule);

  // 验证cron表达式
  if (!cron.validate(cronExpression)) {
    throw new Error('无效的定时表达式');
  }

  // 创建新任务
  const task = cron.schedule(cronExpression, async () => {
    try {
      await callback();
    } catch (error) {
    }
  });

  scheduledTasks[scriptId] = task;
}

/**
 * 取消定时任务
 */
function cancelSchedule(scriptId) {
  if (scheduledTasks[scriptId]) {
    scheduledTasks[scriptId].stop();
    delete scheduledTasks[scriptId];
  }
}

module.exports = {
  sleep,
  pressKey,
  typeText,
  pasteText,
  mouseMove,
  getMousePosition,
  executeSteps,
  scheduleScript,
  cancelSchedule
};
