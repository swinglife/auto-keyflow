// 状态管理
let tasks = [];
let currentTask = null;
let isExecuting = false;
let executingTaskId = null;

// DOM元素
const elements = {
    taskList: document.getElementById('taskList'),
    taskCount: document.getElementById('taskCount'),
    editorPanel: document.getElementById('editorPanel'),
    editorTitle: document.getElementById('editorTitle'),
    editId: document.getElementById('editId'),
    editName: document.getElementById('editName'),
    editDesc: document.getElementById('editDesc'),
    stepsContainer: document.getElementById('stepsContainer'),
    enableSchedule: document.getElementById('enableSchedule'),
    scheduleInputs: document.getElementById('scheduleInputs'),
    scheduleValue: document.getElementById('scheduleValue'),
    scheduleUnit: document.getElementById('scheduleUnit'),
    logContent: document.getElementById('logContent'),
    testPanel: document.getElementById('testPanel'),
    testContent: document.getElementById('testContent')
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    setupEventListeners();
    startMouseTracking();
    showNewTask();
    updateUI();
});

// 设置事件监听
function setupEventListeners() {
    document.getElementById('btnNewTask').addEventListener('click', showNewTask);
    document.getElementById('btnSave').addEventListener('click', saveTask);
    document.getElementById('btnCancel').addEventListener('click', hideEditor);
    document.getElementById('btnCloseEditor').addEventListener('click', hideEditor);
    document.getElementById('btnAddStep').addEventListener('click', () => addStep());
    document.getElementById('btnLang').addEventListener('click', toggleLanguage);
    
    elements.enableSchedule.addEventListener('change', (e) => {
        elements.scheduleInputs.style.display = e.target.checked ? 'flex' : 'none';
    });
    
    document.getElementById('btnToggleTest').addEventListener('click', toggleTestPanel);
    document.getElementById('btnTestKey').addEventListener('click', testKey);
    document.getElementById('btnClearLog').addEventListener('click', clearLog);
    
    window.electronAPI.onExecutionProgress((event, data) => {
        const { index, total } = data;
        log(`${index + 1}/${total}`);
    });
    
    window.electronAPI.onScheduledExecution((event, data) => {
        log(`[${t('scheduled')}] ${data.scriptName}`);
    });
}

// 加载任务列表
async function loadTasks() {
    try {
        const result = await window.electronAPI.getScripts();
        tasks = result || [];
        const scheduledTasks = await window.electronAPI.getScheduledTasks();
        if (scheduledTasks.length > 0) executingTaskId = scheduledTasks[0];
        renderTaskList();
    } catch (error) {
        tasks = [];
        renderTaskList();
    }
}

// 获取定时标签
function getScheduleLabel(schedule) {
    try {
        if (!schedule) return '';
        const parts = schedule.split(' ');
        if (parts.length >= 2 && !isNaN(parseInt(parts[0]))) {
            const value = parts[0];
            const unit = parts[1];
            const unitMap = { 'second': t('second'), 'minute': t('minute'), 'hour': t('hour'), 'day': t('day') };
            return `${value}${unitMap[unit] || unit}`;
        }
        return '';
    } catch (e) { return ''; }
}

// 渲染任务列表
function renderTaskList() {
    if (!elements || !elements.taskList) return;
    const taskArray = [...(tasks || [])].sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : parseInt(a.id);
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : parseInt(b.id);
        return timeB - timeA;
    });
    
    try {
        elements.taskCount.textContent = `${taskArray.length} ${t('taskCount')}`;
        
        if (taskArray.length === 0) {
            elements.taskList.innerHTML = `<div class="empty-state"><p>${t('noTasks')}</p></div>`;
            return;
        }
        
        elements.taskList.innerHTML = taskArray.map(task => {
            const isRunning = executingTaskId === task.id;
            const runBtnText = isRunning ? `⏹ ${t('stop')}` : `▶ ${t('run')}`;
            const runBtnClass = isRunning ? 'btn-danger' : 'btn-primary';
            
            return `
                <div class="task-item ${currentTask?.id === task.id ? 'active' : ''}" data-id="${task.id}">
                    <div class="task-header">
                        <span class="task-name">${escapeHtml(task.name || 'Untitled')}</span>
                        ${task.schedule ? `<span class="task-scheduled">⏰ ${getScheduleLabel(task.schedule)}</span>` : ''}
                        ${isRunning ? `<span class="task-running">● ${t('running')}</span>` : ''}
                    </div>
                    <div class="task-info">
                        ${(task.steps || []).length} ${t('steps')}
                        ${task.description ? ' • ' + escapeHtml(task.description) : ''}
                    </div>
                    <div class="task-actions">
                        <button class="btn ${runBtnClass} btn-sm btn-run" data-id="${task.id}">${runBtnText}</button>
                        <button class="btn btn-sm btn-edit" data-id="${task.id}">${t('edit')}</button>
                        <button class="btn btn-danger btn-sm btn-delete" data-id="${task.id}">${t('delete')}</button>
                    </div>
                </div>
            `;
        }).join('');
        
        document.querySelectorAll('.btn-run').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                executingTaskId === btn.dataset.id ? stopTask(btn.dataset.id) : runTask(btn.dataset.id);
            });
        });
        
        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', (e) => { e.stopPropagation(); editTask(btn.dataset.id); });
        });
        
        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', (e) => { e.stopPropagation(); deleteTask(btn.dataset.id); });
        });
        
        document.querySelectorAll('.task-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.closest('.task-actions')) return;
                editTask(item.dataset.id);
            });
        });
    } catch (error) { log('Render error', 'error'); }
}

// 显示新建任务
function showNewTask() {
    currentTask = null;
    elements.editId.value = '';
    elements.editName.value = '';
    elements.editDesc.value = '';
    elements.enableSchedule.checked = false;
    elements.scheduleInputs.style.display = 'none';
    elements.scheduleValue.value = '1';
    elements.scheduleUnit.value = 'second';
    elements.stepsContainer.innerHTML = '';
    elements.editorTitle.textContent = t('newTask');
    addStep();
    showEditor();
}

// 编辑任务
function editTask(id) {
    const task = tasks.find(s => s.id === id);
    if (!task) return;
    
    currentTask = task;
    elements.editId.value = task.id;
    elements.editName.value = task.name;
    elements.editDesc.value = task.description || '';
    elements.editorTitle.textContent = t('editTask');
    
    if (task.schedule) {
        elements.enableSchedule.checked = true;
        elements.scheduleInputs.style.display = 'flex';
        const parts = task.schedule.split(' ');
        if (parts.length >= 2) {
            elements.scheduleValue.value = parts[0];
            elements.scheduleUnit.value = parts[1];
        }
    } else {
        elements.enableSchedule.checked = false;
        elements.scheduleInputs.style.display = 'none';
        elements.scheduleValue.value = '1';
    }
    
    elements.stepsContainer.innerHTML = '';
    if (task.steps && task.steps.length > 0) {
        task.steps.forEach(step => addStep(step.type, step.value));
    } else {
        addStep();
    }
    showEditor();
}

function showEditor() { elements.editorPanel.classList.remove('hidden'); }
function hideEditor() { elements.editorPanel.classList.add('hidden'); currentTask = null; }

// 添加步骤
function addStep(type = 'hotkey', value = '') {
    const index = elements.stepsContainer.children.length;
    const stepDiv = document.createElement('div');
    stepDiv.className = 'step-item';
    stepDiv.dataset.type = type;
    
    if (type === 'mouse') {
        const [coordType = 'relative', x = '', y = '', action = 'none'] = value.split(',');
        const isAbsolute = coordType === 'abs';
        
        stepDiv.innerHTML = `
            <span class="step-number">${index + 1}</span>
            <select class="form-input step-type" onchange="updateStepUI(this)" style="width: 100px;">
                <option value="hotkey">${t('stepType', 'hotkey')}</option>
                <option value="text">${t('stepType', 'text')}</option>
                <option value="paste">${t('stepType', 'paste')}</option>
                <option value="mouse" selected>${t('stepType', 'mouse')}</option>
                <option value="delay">${t('stepType', 'delay')}</option>
                <option value="task">${t('stepType', 'task')}</option>
            </select>
            <select class="form-input mouse-coord-type" style="width: 90px;" onchange="updateMouseCoordType(this)">
                <option value="relative" ${!isAbsolute ? 'selected' : ''}>${t('mouseRelative')}</option>
                <option value="abs" ${isAbsolute ? 'selected' : ''}>${t('mouseAbsolute')}</option>
            </select>
            <div class="mouse-inputs" style="display: flex; gap: 6px; flex: 1;">
                <input type="number" class="form-input mouse-x" placeholder="X" value="${x}" style="width: 70px;">
                <input type="number" class="form-input mouse-y" placeholder="Y" value="${y}" style="width: 70px;">
                <select class="form-input mouse-action" style="width: 100px;">
                    <option value="none" ${action === 'none' ? 'selected' : ''}>${t('mouseNone')}</option>
                    <option value="click" ${action === 'click' ? 'selected' : ''}>${t('mouseLeftClick')}</option>
                    <option value="dblclick" ${action === 'dblclick' ? 'selected' : ''}>${t('mouseLeftDouble')}</option>
                    <option value="rclick" ${action === 'rclick' ? 'selected' : ''}>${t('mouseRightClick')}</option>
                    <option value="rdblclick" ${action === 'rdblclick' ? 'selected' : ''}>${t('mouseRightDouble')}</option>
                </select>
            </div>
            <button class="btn btn-danger btn-sm btn-remove-step" onclick="removeStep(this)">${t('remove')}</button>
        `;
    } else if (type === 'task') {
        const taskId = value;
        stepDiv.innerHTML = `
            <span class="step-number">${index + 1}</span>
            <select class="form-input step-type" onchange="updateStepUI(this)" style="width: 100px;">
                <option value="hotkey">${t('stepType', 'hotkey')}</option>
                <option value="text">${t('stepType', 'text')}</option>
                <option value="paste">${t('stepType', 'paste')}</option>
                <option value="mouse">${t('stepType', 'mouse')}</option>
                <option value="delay">${t('stepType', 'delay')}</option>
                <option value="task" selected>${t('stepType', 'task')}</option>
            </select>
            <select class="form-input step-task-select" style="flex: 1;">
                ${tasks.map(t => `<option value="${t.id}" ${t.id === taskId ? 'selected' : ''}>${escapeHtml(t.name)}</option>`).join('')}
            </select>
            <button class="btn btn-danger btn-sm btn-remove-step" onclick="removeStep(this)">${t('remove')}</button>
        `;
    } else {
        stepDiv.innerHTML = `
            <span class="step-number">${index + 1}</span>
            <select class="form-input step-type" onchange="updateStepUI(this)">
                <option value="hotkey" ${type === 'hotkey' ? 'selected' : ''}>${t('stepType', 'hotkey')}</option>
                <option value="text" ${type === 'text' ? 'selected' : ''}>${t('stepType', 'text')}</option>
                <option value="paste" ${type === 'paste' ? 'selected' : ''}>${t('stepType', 'paste')}</option>
                <option value="mouse">${t('stepType', 'mouse')}</option>
                <option value="delay" ${type === 'delay' ? 'selected' : ''}>${t('stepType', 'delay')}</option>
                <option value="task">${t('stepType', 'task')}</option>
            </select>
            <input type="text" class="form-input step-value" placeholder="${t('stepValue')}" value="${escapeHtml(value)}">
            <button class="btn btn-danger btn-sm btn-remove-step" onclick="removeStep(this)">${t('remove')}</button>
        `;
    }
    
    elements.stepsContainer.appendChild(stepDiv);
    updateStepNumbers();
}

// 更新步骤UI
function updateStepUI(selectElement) {
    const stepItem = selectElement.closest('.step-item');
    const type = selectElement.value;
    const currentValue = stepItem.querySelector('.step-value')?.value || stepItem.querySelector('.step-task-select')?.value || '';
    const stepNumber = stepItem.querySelector('.step-number').textContent;
    
    if (type === 'mouse') {
        stepItem.innerHTML = `
            <span class="step-number">${stepNumber}</span>
            <select class="form-input step-type" onchange="updateStepUI(this)" style="width: 100px;">
                <option value="hotkey">${t('stepType', 'hotkey')}</option>
                <option value="text">${t('stepType', 'text')}</option>
                <option value="paste">${t('stepType', 'paste')}</option>
                <option value="mouse" selected>${t('stepType', 'mouse')}</option>
                <option value="delay">${t('stepType', 'delay')}</option>
                <option value="task">${t('stepType', 'task')}</option>
            </select>
            <select class="form-input mouse-coord-type" style="width: 90px;" onchange="updateMouseCoordType(this)">
                <option value="relative" selected>${t('mouseRelative')}</option>
                <option value="abs">${t('mouseAbsolute')}</option>
            </select>
            <div class="mouse-inputs" style="display: flex; gap: 6px; flex: 1;">
                <input type="number" class="form-input mouse-x" placeholder="X" style="width: 70px;">
                <input type="number" class="form-input mouse-y" placeholder="Y" style="width: 70px;">
                <select class="form-input mouse-action" style="width: 100px;">
                    <option value="none" selected>${t('mouseNone')}</option>
                    <option value="click">${t('mouseLeftClick')}</option>
                    <option value="dblclick">${t('mouseLeftDouble')}</option>
                    <option value="rclick">${t('mouseRightClick')}</option>
                    <option value="rdblclick">${t('mouseRightDouble')}</option>
                </select>
            </div>
            <button class="btn btn-danger btn-sm btn-remove-step" onclick="removeStep(this)">${t('remove')}</button>
        `;
    } else if (type === 'task') {
        stepItem.innerHTML = `
            <span class="step-number">${stepNumber}</span>
            <select class="form-input step-type" onchange="updateStepUI(this)" style="width: 100px;">
                <option value="hotkey">${t('stepType', 'hotkey')}</option>
                <option value="text">${t('stepType', 'text')}</option>
                <option value="paste">${t('stepType', 'paste')}</option>
                <option value="mouse">${t('stepType', 'mouse')}</option>
                <option value="delay">${t('stepType', 'delay')}</option>
                <option value="task" selected>${t('stepType', 'task')}</option>
            </select>
            <select class="form-input step-task-select" style="flex: 1;">
                ${tasks.map(t => `<option value="${t.id}">${escapeHtml(t.name)}</option>`).join('')}
            </select>
            <button class="btn btn-danger btn-sm btn-remove-step" onclick="removeStep(this)">${t('remove')}</button>
        `;
    } else {
        stepItem.innerHTML = `
            <span class="step-number">${stepNumber}</span>
            <select class="form-input step-type" onchange="updateStepUI(this)">
                <option value="hotkey" ${type === 'hotkey' ? 'selected' : ''}>${t('stepType', 'hotkey')}</option>
                <option value="text" ${type === 'text' ? 'selected' : ''}>${t('stepType', 'text')}</option>
                <option value="paste" ${type === 'paste' ? 'selected' : ''}>${t('stepType', 'paste')}</option>
                <option value="mouse">${t('stepType', 'mouse')}</option>
                <option value="delay" ${type === 'delay' ? 'selected' : ''}>${t('stepType', 'delay')}</option>
                <option value="task">${t('stepType', 'task')}</option>
            </select>
            <input type="text" class="form-input step-value" placeholder="${t('stepValue')}" value="${escapeHtml(currentValue)}">
            <button class="btn btn-danger btn-sm btn-remove-step" onclick="removeStep(this)">${t('remove')}</button>
        `;
    }
}

function removeStep(btn) { btn.closest('.step-item').remove(); updateStepNumbers(); }

function updateStepNumbers() {
    document.querySelectorAll('.step-number').forEach((el, index) => { el.textContent = index + 1; });
}

// 保存任务
async function saveTask() {
    const name = elements.editName.value.trim();
    if (!name) { log(t('inputTaskName'), 'error'); elements.editName.focus(); return; }
    
    const steps = [];
    document.querySelectorAll('.step-item').forEach(item => {
        const typeSelect = item.querySelector('.step-type');
        const type = typeSelect ? typeSelect.value : 'hotkey';
        let value = '';
        
        if (type === 'mouse') {
            const coordType = item.querySelector('.mouse-coord-type')?.value || 'relative';
            const x = item.querySelector('.mouse-x')?.value || '0';
            const y = item.querySelector('.mouse-y')?.value || '0';
            const action = item.querySelector('.mouse-action')?.value || 'none';
            value = `${coordType},${x},${y},${action}`;
        } else if (type === 'task') {
            value = item.querySelector('.step-task-select')?.value || '';
        } else {
            value = item.querySelector('.step-value')?.value || '';
        }
        
        if (value.trim()) steps.push({ type, value });
    });
    
    if (steps.length === 0) { log(t('addAtLeastOneStep'), 'error'); return; }
    
    let schedule = null;
    if (elements.enableSchedule.checked) {
        const value = parseInt(elements.scheduleValue.value);
        const unit = elements.scheduleUnit.value;
        if (!value || value < 1) { log(t('inputTaskName'), 'error'); return; }
        schedule = `${value} ${unit}`;
    }
    
    const task = { id: elements.editId.value || undefined, name, description: elements.editDesc.value.trim(), steps, schedule };
    
    try {
        const result = await window.electronAPI.saveScript(task);
        if (schedule) {
            await window.electronAPI.scheduleScript(result.id, schedule);
            log(`${t('scheduledStarted')}: ${result.name}`);
        } else if (task.id) await window.electronAPI.cancelSchedule(task.id);
        
        log(t('taskSaved'), 'success');
        hideEditor();
        loadTasks();
    } catch (error) { log(t('failed'), 'error'); }
}

// 删除任务
async function deleteTask(id) {
    const task = tasks.find(s => s.id === id);
    const confirmed = await window.electronAPI.showConfirm(`${t('confirmDelete')} "${task ? task.name : 'Unknown'}"?`);
    if (!confirmed) { log(t('cancelled')); return; }
    
    try {
        await window.electronAPI.cancelSchedule(id);
        await window.electronAPI.deleteScript(id);
        log(t('taskDeleted'), 'success');
        loadTasks();
    } catch (error) { log(t('failed'), 'error'); }
}

// 运行任务
async function runTask(id) {
    const task = tasks.find(s => s.id === id);
    if (!task) return;
    
    if (task.schedule) {
        executingTaskId = id;
        renderTaskList();
        try {
            await window.electronAPI.scheduleScript(id, task.schedule);
            log(`${t('scheduledStarted')}: ${task.name}`);
        } catch (error) {
            log(t('failed'), 'error');
            executingTaskId = null;
            renderTaskList();
        }
    } else {
        if (isExecuting) { log(t('taskRunning'), 'error'); return; }
        
        isExecuting = true;
        executingTaskId = id;
        renderTaskList();
        log(`${t('executing')}: ${task.name}`);
        
        try {
            const result = await window.electronAPI.executeScript(task.steps);
            log(result.success ? t('completed') : t('failed'), result.success ? 'success' : 'error');
        } catch (error) { log(t('failed'), 'error'); }
        finally {
            isExecuting = false;
            executingTaskId = null;
            renderTaskList();
        }
    }
}

// 停止任务
async function stopTask(id) {
    const task = tasks.find(s => s.id === id);
    if (!task) return;
    
    if (task.schedule) {
        try {
            await window.electronAPI.cancelSchedule(id);
            executingTaskId = null;
            renderTaskList();
            log(t('scheduledStopped'), 'success');
        } catch (error) { log(t('failed'), 'error'); }
    } else {
        isExecuting = false;
        executingTaskId = null;
        renderTaskList();
        log(t('scheduledStopped'), 'success');
    }
}

// 测试按键
async function testKey() {
    const input = document.getElementById('testKeyInput');
    const key = input.value.trim();
    if (!key) return;
    
    try {
        const result = await window.electronAPI.testKey(key);
        log(result.success ? t('completed') : t('failed'), result.success ? 'success' : 'error');
    } catch (error) { log(t('failed'), 'error'); }
    input.value = '';
}

// 切换测试面板
function toggleTestPanel() {
    elements.testContent.classList.toggle('hidden');
    document.getElementById('btnToggleTest').textContent = 
        elements.testContent.classList.contains('hidden') ? t('expand') : t('collapse');
}

// 日志
function log(message, type = 'default') {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    const time = new Date().toLocaleTimeString();
    entry.innerHTML = `<span class="log-time">[${time}]</span><span class="log-message ${type !== 'default' ? 'log-' + type : ''}">${escapeHtml(message)}</span>`;
    elements.logContent.appendChild(entry);
    elements.logContent.scrollTop = elements.logContent.scrollHeight;
}

// 清空日志
function clearLog() {
    elements.logContent.innerHTML = '';
    log(t('logCleared'));
}

// HTML转义
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 更新鼠标坐标类型
function updateMouseCoordType(selectElement) {
    const coordType = selectElement.value;
    const stepItem = selectElement.closest('.step-item');
    const xInput = stepItem.querySelector('.mouse-x');
    const yInput = stepItem.querySelector('.mouse-y');
    
    if (coordType === 'relative') { xInput.placeholder = 'ΔX'; yInput.placeholder = 'ΔY'; }
    else { xInput.placeholder = 'X'; yInput.placeholder = 'Y'; }
}

// 鼠标追踪
let mouseTrackingInterval = null;
function startMouseTracking() {
    const mouseDisplay = document.getElementById('mousePosition');
    if (!mouseDisplay) return;
    
    mouseTrackingInterval = setInterval(async () => {
        try {
            const result = await window.electronAPI.getMousePosition();
            if (result.success) {
                const { x, y } = result.position;
                mouseDisplay.textContent = `X: ${x}, Y: ${y}`;
            }
        } catch (error) {}
    }, 100);
}

// 停止追踪
window.addEventListener('beforeunload', () => {
    if (mouseTrackingInterval) clearInterval(mouseTrackingInterval);
});