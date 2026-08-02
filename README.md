# 🎭 整蛊合集（Prank Site）

逗朋友玩的整蛊网页合集。纯静态站点，零依赖，部署在 GitHub Pages。

## 页面列表

| 页面 | 说明 |
|------|------|
| `hongbao.html` | 假红包：点开显示 ¥88888，再点变表情包 + "你被耍了" |
| `lottery.html` | 假中奖：转盘必中 iPhone，填完信息弹"恭喜你被耍了" |
| `chat.html` | 假聊天记录：伪造微信对话，点文字可编辑，用于截图 |
| `scare.html` | 惊吓弹窗：伪装"今日运势测试"，数秒后全屏鬼脸 + 尖叫 |
| `challenge.html` | 答题闯关：5 道题限时作答，答对加分，答错/超时触发惊吓惩罚，通关发假大奖 |
| `index.html` | 入口页（伪装成"网络检测工具"，藏 5 个入口 + 随机整一个） |

## 发给朋友的话术

> 兄弟，帮我测下这个网络检测工具，我网页打不开 😭
> https://mengbo0815.github.io/prank-site/

（发链接前先自己测一遍，选好想整的入口，或者直接发 scare.html / hongbao.html 的链接）

## 如何修改内容

所有可配置项都在各 HTML 文件顶部的 `config` 对象里，直接改数值/文案即可：

- **红包金额 / 表情** → `hongbao.html` 顶部 `config.amount`、`config.emoji`
- **中奖奖品 / 转盘文案** → `lottery.html` 顶部 `config.prizes`、`config.winner`
- **聊天内容 / 好友昵称** → `chat.html` 顶部 `config.messages`、`config.friendName`
- **惊吓触发时间 / 音效开关** → `scare.html` 顶部 `config.delayMs`、`config.sound`
- **闯关题目 / 限时 / 通关线 / 奖励** → `challenge.html` 顶部 `config.questions`、`config.timePerQ`、`config.passScore`、`config.rewardAmount`（每题 `punish` 字段是答错时的嘲讽文案）

## 如何新增页面

1. 复制任意一个页面作为模板
2. 改标题和内容，写自己的恶搞逻辑
3. 在 `index.html` 的 `.door-grid` 里加一个入口
4. `git add . && git commit -m "xxx" && git push` → 自动部署上线

## 技术栈

- 纯 HTML + CSS + 原生 JS，无框架无构建
- 尖叫音效用 Web Audio API 实时合成（`assets/scare-sound.js`），无外部音频文件
- 移动端优先，兼容微信内置浏览器
- 部署：GitHub Actions（`.github/workflows/deploy.yml`），push 即上线

## 合规说明

- 所有骗局最终都会揭示"你被耍了"，属朋友间恶搞，不涉及真实诈骗
- 惊吓页有音量上限（-3dB 内）+ 右上角 ✕ 逃生按钮
- 无任何数据上传，表单信息只存在浏览器里
