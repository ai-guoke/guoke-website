# 国科智飞 OCR 官网

基于 Node.js + Express 实现的企业官网，提供 AI OCR 解决方案介绍、技术亮点展示以及在线合作咨询表单。后端负责转发表单内容到指定邮箱，并内置 Docker 多阶段镜像与 Compose 配置，支持本地开发与生产环境一键部署。

## 功能亮点

- 响应式静态页面，覆盖企业简介、解决方案、技术优势与行业案例
- 联系我们表单会通过 SMTP 自动发送邮件至企业邮箱
- 深浅色主题切换、滚动动画和操作提示，带来顺畅体验
- 所有静态资源（CSS/JS/字体）均为本地托管，优化国内访问速度

## 技术栈

- 前端：原生 HTML、CSS、JavaScript
- 后端：Node.js 20、Express、Nodemailer、Compression、CORS
- 部署：Docker 多阶段构建、Docker Compose（生产/开发）

## 目录结构

```
.
├── assets/              # 样式、脚本与字体资源
│   ├── css/style.css
│   ├── js/main.js
│   └── fonts/
├── index.html           # 官网页面入口
├── server.js            # Express 服务入口
├── package.json         # 项目信息与依赖
├── Dockerfile           # 多阶段 Dockerfile
├── docker-compose.yml   # 生产环境 Compose 配置
├── docker-compose.dev.yml
├── .env.example         # 环境变量示例
└── README.md
```

## 环境准备

- Node.js ≥ 20（本地开发时需要）
- npm（项目已包含 `package-lock.json`）
- Docker Engine 20+（如需容器化部署）
- Docker Compose V2（`docker compose` 命令）

## 快速开始（本地开发）

```bash
git clone <repository>
cd ocr-website-codex

cp .env.example .env          # 填写 SMTP 账号等敏感信息
npm install
npm run dev                   # 默认监听 http://0.0.0.0:8080
```

> 提示：`MAIL_PASS` 等敏感信息仅保存在 `.env`，请勿提交到版本库。

## 环境变量说明

| 变量名 | 默认值 | 说明 |
| --- | --- | --- |
| `MAIL_HOST` | `smtp.qq.com` | SMTP 服务器地址 |
| `MAIL_PORT` | `465` | SMTP 端口（SSL） |
| `MAIL_USER` | `907516241@qq.com` | 发件邮箱账号 |
| `MAIL_PASS` | _(空)_ | 发件邮箱授权码或密码（必填） |
| `MAIL_TO` | `gavincoder@163.com` | 接收咨询的目标邮箱 |
| `MAIL_FROM_LABEL` | `国科智飞官网` | 邮件发件显示名称 |
| `PORT` | `8080` | Node.js 服务监听端口 |
| `HOST` | `0.0.0.0` | 监听地址 |

## Docker 一键部署

### 生产环境（推荐）

```bash
docker compose up -d --build
```

- 构建并使用 Dockerfile 中的 `production` 阶段（Node 20 Alpine）
- 自动加载 `.env` 中配置，容器监听 `8080`
- 支持自动重启，可随时查看日志：

```bash
docker compose logs -f
```

停止服务：

```bash
docker compose down
```

### 开发环境（热更新）

```bash
docker compose -f docker-compose.dev.yml up
```

- 基于官方 `node:20-alpine` 镜像运行
- 挂载当前目录到容器 `/app`，并使用命名卷保存 `node_modules`
- 服务启动后可访问 `http://localhost:8080`
- 结束开发：

```bash
docker compose -f docker-compose.dev.yml down
```

## 手动构建运行镜像

```bash
docker build -t ocr-website:latest --target production .
docker run -d --name ocr-website \
  --env-file .env \
  -p 8080:8080 \
  ocr-website:latest
```

## 常见操作

- 查看应用日志：`docker compose logs -f` 或本地 `npm run dev` 输出
- 更新依赖：`npm install <pkg>`，重新构建镜像或重启服务生效
- 检查端口占用：`lsof -i :8080`

## 许可证

本项目遵循 [MIT License](https://opensource.org/licenses/MIT)。
