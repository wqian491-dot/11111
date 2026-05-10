# Lumina AI

一个类似豆�?/ ChatGPT �?AI 对话网站，当前已完成前端 UI、Node.js + Express 后端、MySQL 存储、登录鉴权、历史记录和流式聊天能力�?
## 项目结构

```text
lumina-ai/
├─ docs/
�? └─ api.md
├─ nginx/
�? └─ default.conf
├─ server/
�? ├─ sql/
�? �? └─ schema.sql
�? └─ src/
�?    ├─ config/
�?    ├─ controllers/
�?    ├─ middlewares/
�?    ├─ routes/
�?    ├─ services/
�?    ├─ types/
�?    ├─ utils/
�?    ├─ app.ts
�?    └─ index.ts
├─ src/
�? ├─ components/
�? ├─ services/
�? ├─ App.tsx
�? └─ types.ts
├─ .env.example
├─ .env.production.example
├─ .dockerignore
├─ docker-compose.yml
├─ Dockerfile
├─ Dockerfile.nginx
└─ README.md
```

## 已实现功�?
- 用户注册 / 登录
- JWT 鉴权
- AI 对话
- 流式打字回复
- 按用户保存聊天记�?- 历史会话列表查询
- 会话详情查询
- 删除历史会话
- Docker 化部�?
## 本地开�?
### 1. 配置环境变量

复制 `.env.example` �?`.env`�?
```env
PORT=4000
CLIENT_ORIGIN=http://localhost:3000
JWT_SECRET=replace-with-a-secure-secret

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=123456
DB_NAME=lumina_ai

OPENAI_API_KEY=your-deepseek-api-key
OPENAI_BASE_URL=https://api.deepseek.com
DEFAULT_MODEL=deepseek-v4-flash
```

说明�?
- `OPENAI_API_KEY` 可以直接填写你的 DeepSeek API Key
- `OPENAI_BASE_URL` 对接 DeepSeek 时填�?`https://api.deepseek.com`
- 如果本机没有 MySQL，后端会自动退到“本地文件模式”，数据会保存在 `server/data/memory-store.json`

### 2. DeepSeek 推荐配置

如果你只想最快跑通，推荐直接使用�?
```env
OPENAI_API_KEY=你的 DeepSeek Key
OPENAI_BASE_URL=https://api.deepseek.com
DEFAULT_MODEL=deepseek-v4-flash
```

可选模型：

- `deepseek-v4-flash`: 速度快，适合日常聊天
- `deepseek-v4-pro`: 质量更高，适合复杂任务
- `deepseek-reasoner`: 更适合推理分析场景
- `deepseek-chat`: 兼容保底模型�?
前端开发环境可选：

```env
VITE_API_BASE_URL=http://localhost:4000/api
```

### 2. 初始化数据库

执行 [server/sql/schema.sql](/E:/bangzuoUI/lumina-ai/server/sql/schema.sql)

### 3. 启动后端

```bash
npm run server:dev
```

### 4. 启动前端

```bash
npm run dev
```

## Docker 部署

### 1. 准备生产环境变量

参�?[.env.production.example](/E:/bangzuoUI/lumina-ai/.env.production.example)�?
```env
OPENAI_API_KEY=your-openai-compatible-key
OPENAI_BASE_URL=https://api.openai.com/v1
DEFAULT_MODEL=gpt-4o-mini
```

### 2. 构建前端

```bash
npm run build
```

### 3. 启动整套服务

Windows PowerShell:

```powershell
$env:OPENAI_API_KEY="your-key"
docker compose up --build -d
```

Linux / macOS:

```bash
OPENAI_API_KEY=your-key docker compose up --build -d
```

### 4. 访问地址

- 前端: `http://localhost`
- 后端 API: `http://localhost:4000/api`

## 容器说明

- `mysql`: MySQL 8.4，首次启动自动执�?`schema.sql`
- `api`: Node.js + Express 服务
- `web`: Nginx 静态站点，并将 `/api` 反向代理到后�?
## API 文档

详见 [docs/api.md](/E:/bangzuoUI/lumina-ai/docs/api.md)



