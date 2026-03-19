// i18n - 国际化
const i18n = {
  zh: {
    // 通用
    appName: 'AutoKeyflow',
    newTask: '新建任务',
    editTask: '编辑任务',
    taskNameLabel: '任务名称 *',
    taskNamePlaceholder: '输入任务名称',
    descriptionLabel: '描述',
    descriptionPlaceholder: '任务描述（可选）',
    save: '保存',
    cancel: '取消',
    delete: '删除',
    edit: '编辑',
    run: '运行',
    stop: '停止',
    remove: '删除',
    addStep: '添加步骤',
    close: '关闭',
    confirm: '确认',
    
    // 头部
    mousePosition: '鼠标位置',
    
    // 任务列表
    taskList: '任务列表',
    taskCount: '个任务',
    noTasks: '暂无任务，点击右上角新建',
    steps: '个步骤',
    running: '运行中',
    scheduled: '定时',
    
    // 编辑器
    scheduleSettings: '定时设置',
    enableSchedule: '启用定时执行',
    scheduleValue: '间隔数值',
    scheduleUnit: '单位',
    second: '秒',
    minute: '分',
    hour: '时',
    day: '天',
    executionSteps: '执行步骤',
    
    // 步骤类型
    stepType: {
      hotkey: '热键',
      text: '输入文本',
      paste: '粘贴文本',
      mouse: '鼠标移动',
      delay: '延时(ms)',
      task: '调用任务'
    },
    
    stepValue: '值',
    
    // 鼠标选项
    mouseRelative: '相对移动',
    mouseAbsolute: '绝对坐标',
    mouseNone: '无动作',
    mouseLeftClick: '左键单击',
    mouseLeftDouble: '左键双击',
    mouseRightClick: '右键单击',
    mouseRightDouble: '右键双击',
    
    // 日志
    logTitle: '执行日志',
    clearLog: '清空',
    system: '系统',
    
    // 测试面板
    quickTest: '快速测试',
    collapse: '收起',
    expand: '展开',
    testKey: '测试按键',
    keyPlaceholder: '按键，如: win+r',
    
    // 消息
    inputTaskName: '请输入任务名称',
    addAtLeastOneStep: '请至少添加一个步骤',
    invalidSchedule: '请输入有效的定时数值',
    taskSaved: '任务已保存',
    taskDeleted: '任务已删除',
    taskRunning: '有任务正在执行',
    confirmDelete: '删除任务',
    executing: '执行',
    completed: '完成',
    failed: '失败',
    scheduledStarted: '定时任务已启动',
    scheduledStopped: '定时任务已停止',
    cancelled: '已取消',
    logCleared: '日志已清空',
    
    // 免责声明
    disclaimer1: '⚠️ 免责声明：本软件仅供学习和研究自动化技术使用。使用本软件产生的一切后果由用户自行承担。',
    disclaimer2: '请遵守相关法律法规，不得用于非法用途或侵犯他人权益。'
  },
  
  en: {
    // General
    appName: 'AutoKeyflow',
    newTask: 'New Task',
    editTask: 'Edit Task',
    taskNameLabel: 'Task Name *',
    taskNamePlaceholder: 'Enter task name',
    descriptionLabel: 'Description',
    descriptionPlaceholder: 'Task description (optional)',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    run: 'Run',
    stop: 'Stop',
    remove: 'Remove',
    addStep: 'Add Step',
    close: 'Close',
    confirm: 'Confirm',
    
    // Header
    mousePosition: 'Mouse Position',
    
    // Task List
    taskList: 'Task List',
    taskCount: 'tasks',
    noTasks: 'No tasks yet, click New Task button',
    steps: 'steps',
    running: 'Running',
    scheduled: 'Scheduled',
    
    // Editor
    scheduleSettings: 'Schedule',
    enableSchedule: 'Enable scheduled execution',
    scheduleValue: 'Interval',
    scheduleUnit: 'Unit',
    second: 'Second',
    minute: 'Minute',
    hour: 'Hour',
    day: 'Day',
    executionSteps: 'Execution Steps',
    
    // Step types
    stepType: {
      hotkey: 'Hotkey',
      text: 'Type Text',
      paste: 'Paste',
      mouse: 'Mouse Move',
      delay: 'Delay(ms)',
      task: 'Call Task'
    },
    
    stepValue: 'Value',
    
    // Mouse options
    mouseRelative: 'Relative',
    mouseAbsolute: 'Absolute',
    mouseNone: 'None',
    mouseLeftClick: 'Left Click',
    mouseLeftDouble: 'Left Double',
    mouseRightClick: 'Right Click',
    mouseRightDouble: 'Right Double',
    
    // Log
    logTitle: 'Execution Log',
    clearLog: 'Clear',
    system: 'System',
    
    // Test Panel
    quickTest: 'Quick Test',
    collapse: 'Collapse',
    expand: 'Expand',
    testKey: 'Test Key',
    keyPlaceholder: 'Key, e.g. win+r',
    
    // Messages
    inputTaskName: 'Please enter task name',
    addAtLeastOneStep: 'Please add at least one step',
    invalidSchedule: 'Please enter valid schedule value',
    taskSaved: 'Task saved',
    taskDeleted: 'Task deleted',
    taskRunning: 'A task is already running',
    confirmDelete: 'Delete Task',
    executing: 'Executing',
    completed: 'Completed',
    failed: 'Failed',
    scheduledStarted: 'Scheduled task started',
    scheduledStopped: 'Scheduled task stopped',
    cancelled: 'Cancelled',
    logCleared: 'Log cleared',
    
    // Disclaimer
    disclaimer1: '⚠️ Disclaimer: This software is for educational and research purposes only. Users are solely responsible for any consequences.',
    disclaimer2: 'Please comply with relevant laws and regulations.'
  }
};

// 当前语言
let currentLang = localStorage.getItem('autokeyflow-lang') || 'zh';

// 翻译函数
function t(key, subKey) {
  const lang = i18n[currentLang];
  if (!lang) return key;
  
  let text = lang[key];
  if (subKey && typeof text === 'object') {
    text = text[subKey];
  }
  
  return text || key;
}

// 设置语言
function setLanguage(lang) {
  if (i18n[lang]) {
    currentLang = lang;
    localStorage.setItem('autokeyflow-lang', lang);
    updateUI();
  }
}

// 切换语言
function toggleLanguage() {
  const newLang = currentLang === 'zh' ? 'en' : 'zh';
  setLanguage(newLang);
}

// 更新界面
function updateUI() {
  // 更新按钮文字
  const langBtn = document.getElementById('btnLang');
  if (langBtn) {
    langBtn.textContent = currentLang === 'zh' ? 'EN' : '中';
  }
  
  // 更新静态文本
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const subKey = el.getAttribute('data-i18n-sub');
    if (key) {
      el.textContent = t(key, subKey);
    }
  });
  
  // 更新占位符
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    const subKey = el.getAttribute('data-i18n-sub');
    if (key) {
      el.placeholder = t(key, subKey);
    }
  });
  
  // 更新 select options（定时单位）
  const scheduleUnit = document.getElementById('scheduleUnit');
  if (scheduleUnit) {
    const options = scheduleUnit.querySelectorAll('option');
    options.forEach(opt => {
      const value = opt.value;
      if (value && t(value)) {
        opt.textContent = t(value);
      }
    });
  }
  
  // 更新编辑器标题
  const editorTitle = document.getElementById('editorTitle');
  if (editorTitle) {
    const isNewTask = !document.getElementById('editId').value;
    editorTitle.textContent = isNewTask ? t('newTask') : t('editTask');
  }
  
  // 刷新任务列表
  if (typeof renderTaskList === 'function') {
    renderTaskList();
  }
  
  // 更新测试面板按钮
  const toggleBtn = document.getElementById('btnToggleTest');
  if (toggleBtn && typeof elements !== 'undefined' && elements.testContent) {
    toggleBtn.textContent = elements.testContent.classList.contains('hidden') ? t('expand') : t('collapse');
  }
  
  // 更新步骤中的下拉选项
  updateStepTranslations();
}

// 更新步骤中的翻译
function updateStepTranslations() {
  if (typeof elements === 'undefined' || !elements.stepsContainer) return;
  
  document.querySelectorAll('.step-item').forEach(stepItem => {
    const typeSelect = stepItem.querySelector('.step-type');
    const coordSelect = stepItem.querySelector('.mouse-coord-type');
    const actionSelect = stepItem.querySelector('.mouse-action');
    
    // 更新步骤类型选项
    if (typeSelect) {
      const currentValue = typeSelect.value;
      const options = typeSelect.querySelectorAll('option');
      options.forEach(opt => {
        const val = opt.value;
        opt.textContent = t('stepType', val) || val;
      });
      typeSelect.value = currentValue;
    }
    
    // 更新坐标类型选项
    if (coordSelect) {
      const currentValue = coordSelect.value;
      coordSelect.querySelectorAll('option').forEach(opt => {
        const val = opt.value;
        opt.textContent = val === 'relative' ? t('mouseRelative') : t('mouseAbsolute');
      });
      coordSelect.value = currentValue;
    }
    
    // 更新鼠标动作选项
    if (actionSelect) {
      const currentValue = actionSelect.value;
      const actionMap = {
        'none': t('mouseNone'),
        'click': t('mouseLeftClick'),
        'dblclick': t('mouseLeftDouble'),
        'rclick': t('mouseRightClick'),
        'rdblclick': t('mouseRightDouble')
      };
      actionSelect.querySelectorAll('option').forEach(opt => {
        const val = opt.value;
        opt.textContent = actionMap[val] || val;
      });
      actionSelect.value = currentValue;
    }
    
    // 更新输入框占位符
    const valueInput = stepItem.querySelector('.step-value');
    if (valueInput) {
      valueInput.placeholder = t('stepValue');
    }
    
    // 更新删除按钮
    const removeBtn = stepItem.querySelector('.btn-remove-step');
    if (removeBtn) {
      removeBtn.textContent = t('remove');
    }
  });
}