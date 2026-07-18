# 心芽

「心芽」是一款温柔、不评判情绪的电子宠物 Web 应用。你可以每天留下一次心情，心芽会回应你、获得经验并逐渐成长。即使中断记录，它也不会死亡、生病、掉级或责怪你。

应用不需要账号和后端服务，全部数据只保存在当前浏览器的 `localStorage` 中。

## 功能

- 每日心情记录：开心、平静、一般、难过和疲惫五种心情
- 可选备注：每条记录最多 100 个字符，当天可随时修改
- 温柔回应：每种心情提供多条随机回应文案
- 成长系统：首次记录当天获得 10 XP，共有 5 个等级和 3 个成长阶段
- 外观选择：青芽、莓芽和月芽三种可切换样式
- 宠物互动：呼吸、眨眼、情绪表情、鼠标方向追踪和不同方向动作
- 心情日历：支持月份切换、每日详情、本月统计和常见心情统计
- 连续记录：按本地日期计算，断签只会重新计数，不惩罚宠物
- 本地持久化：刷新后保留数据，并对缺失或损坏的存档安全降级
- 响应式布局：适配手机与桌面屏幕
- 无障碍支持：键盘焦点、语义标签及 `prefers-reduced-motion`

## 技术栈

- React
- TypeScript
- Vite
- 普通 CSS
- Vitest
- GitHub Actions / GitHub Pages

项目没有后端、数据库、登录、AI 接口或外部图片依赖。

## 本地启动

建议使用当前 Node.js LTS 版本，并确保已安装 npm。

```bash
git clone <你的仓库地址>
cd <仓库目录>
npm ci
npm run dev
```

开发服务器启动后，按照终端显示的本地地址访问应用。

如果没有 `package-lock.json`，可以使用 `npm install` 安装依赖；本项目已经提交锁文件，日常推荐使用 `npm ci` 保持安装结果一致。

## 测试与构建

运行规则测试：

```bash
npm run test
```

执行 TypeScript 检查和生产构建：

```bash
npm run build
```

一次运行全部检查：

```bash
npm run check
```

本地预览生产构建：

```bash
npm run preview
```

构建产物位于 `dist/`，该目录不需要提交到 Git。

## npm 脚本

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run test` | 单次运行 Vitest 测试 |
| `npm run build` | 执行 TypeScript 检查并生成生产构建 |
| `npm run check` | 依次运行测试和生产构建 |
| `npm run preview` | 在本地预览 `dist/` 构建结果 |

## 部署到 GitHub Pages

项目已经包含 [GitHub Pages 自动部署工作流](.github/workflows/deploy-pages.yml)。工作流会在 `main` 分支收到推送时：

1. 安装锁定版本的依赖
2. 运行全部测试
3. 使用当前仓库名生成适用于 `/<仓库名>/` 的 Vite `base` 路径
4. 构建并上传 `dist/`
5. 发布到 GitHub Pages

首次发布前，在 GitHub 仓库中进入 **Settings → Pages**，将 **Build and deployment → Source** 设置为 **GitHub Actions**。之后推送到 `main` 即会自动部署，也可以在 Actions 页面手动运行工作流。

`vite.config.ts` 默认使用相对资源路径，方便本地预览和静态托管；GitHub Actions 构建时会通过 Vite 的 `--base` 参数注入仓库项目页路径，因此无需在代码中写死用户名或仓库名。

## 数据与隐私

- 宠物、XP 和全部心情记录只存储在当前站点的浏览器 `localStorage` 中。
- 项目不会把记录上传到服务器。
- 更换浏览器、清除站点数据或更换设备后，记录不会自动同步。
- GitHub Pages 的域名或仓库路径发生变化时，浏览器会将其视为不同站点，旧路径下的本地数据不会自动迁移。

## 项目结构

```text
src/
├── components/       页面和交互组件
├── lib/              日期、日历、记录与存储规则
├── App.tsx           应用主界面与状态协调
├── styles.css        全局样式、宠物绘制与动画
└── types.ts          数据类型与固定配置
.github/workflows/    GitHub Pages 自动部署
```

## 参与贡献

欢迎通过 Issue 提交建议或问题，也欢迎 Fork 项目并发起 Pull Request。提交改动前请先运行：

```bash
npm run check
```

请避免提交 `node_modules/`、`dist/`、本地环境变量、编辑器缓存或包含个人情绪记录的调试数据。

## 开源许可

本项目采用 [MIT License](LICENSE)。
