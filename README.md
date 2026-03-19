# AutoKeyflow

模拟键盘鼠标的自动化工具，搞定重复的键盘鼠标操作，可以编排自己的任务流程。（原本是为了让自己在无键盘操作的机房内管理多台电脑，方便自己执行重复操作写的工具）现在开源下

A keyboard and mouse simulation automation tool that handles repetitive keystrokes and clicks for you, allowing you to orchestrate your own task workflows. （Originally written to manage multiple computers in a keyboardless server room, making it easier to execute repetitive operations） Now open-sourced.


<img src="./assets/main.png" width="400" alt="Main Interface">
<img src="./assets/main-cn.png" width="400" alt="Main Interface CN">

---

## 中文

### 功能说明

- 模拟键盘按键、组合键（比如 win+r）
- 鼠标移动、点击
- 定时自动执行（每几秒/几分/几小时/几天）
- 把多个操作编成一个任务，可以循环执行
- 任务之间可以互相调用，把多个任务编排成一个执行任务

## 技术栈

- Electron - desktop app framework / 做桌面应用
- @nut-tree/nut-js - keyboard/mouse control / 控制键盘鼠标
- node-cron - scheduling / 定时任务
- Node.js 18+

---

### 运行


```bash
npm install
npm start
```

### 使用方法

1. 点「新建任务」
2. 添加步骤：
   - **热键**：比如 `win+r`、`ctrl+c`
   - **输入文本**：逐个字符输入
   - **粘贴剪切板**：适合大段文字，执行时会将输入内容保存到剪切板
   - **鼠标移动**：支持相对坐标和绝对坐标，会模拟鼠标轨迹
   - **延时**：等多少毫秒
   - **调用任务**：执行另一个任务，如果是定时任务则只会执行一次
3. 可选：开启定时执行
4. 点运行

---


## English

### What it does

- Simulate keyboard keystrokes and hotkeys (e.g., win+r)
- Mouse movement and clicking
- Scheduled execution (every N seconds/minutes/hours/days)
- Chain multiple actions into a task that can run in loops
- Tasks can call each other, allowing you to orchestrate complex workflows from multiple tasks

## Tech Stack

- Electron - desktop app framework
- @nut-tree/nut-js - keyboard/mouse control
- node-cron - scheduling
- Node.js 18+

---

### Run

```bash
npm install
npm start
```

### Usage

1. Click "New Task"
2. Add steps:
   - **Hotkey**: e.g., `win+r`, `ctrl+c`
   - **Type Text**: character by character input
   - **Paste**: Good for long text. The input content will be saved to clipboard during execution
   - **Mouse Move**: Supports relative and absolute coordinates. Simulates mouse movement trajectory
   - **Delay**: Wait N milliseconds
   - **Call Task**: Execute another task. If the called task is scheduled, it will only execute once
3. Optional: Enable scheduled execution
4. Click run

---



## Disclaimer / 免责申明

This software is for educational and research purposes in automation technology only. Users are solely responsible for any consequences arising from the use of this software. Please comply with relevant laws and regulations, and do not use it for illegal purposes or infringement of others' rights.

本软件仅供学习和研究自动化技术使用。使用本软件产生的一切后果由用户自行承担。请遵守相关法律法规，不得用于非法用途或侵犯他人权益。

---

MIT License
