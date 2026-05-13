## AI 行业应用拆解工作台

基于 Next.js 构建的 AI SaaS MVP，支持输入行业与业务场景，自动生成四层拆解方案，并可在模块上下文中继续 AI 对话。

## 本地运行

1) 安装依赖

```bash
npm install
```

2) 配置环境变量（DeepSeek）

```bash
cp .env.example .env.local
```

在 `.env.local` 中填入：

- `DEEPSEEK_API_KEY`
- `DEEPSEEK_MODEL`（可选，默认 `deepseek-chat`）

3) 启动开发服务

```bash
npm run dev
```

打开浏览器访问 `http://localhost:3000`（若端口占用会自动切换）。

## DeepSeek 接入说明

- 生成拆解方案接口：`POST /api/analysis`
- 模块对话接口：`POST /api/chat`
- 服务端调用文件：`src/lib/deepseek.ts`
- 前端调用封装：`src/lib/ai.ts`

未配置 API Key 时，系统会自动降级为本地 mock 数据，不影响页面演示。

## 部署到 Vercel

### 方式 A：GitHub 连接（推荐）

1. 在 GitHub 新建仓库，把本项目推上去（**不要**提交 `.env.local`，密钥只在 Vercel 后台配置）。
2. 打开 [Vercel Dashboard](https://vercel.com/new)，用 GitHub 登录，**Import** 该仓库。
3. Framework Preset 选 **Next.js**，根目录保持默认，直接 **Deploy**。
4. 部署完成后进入项目 **Settings → Environment Variables**，为 **Production**（以及需要的话 **Preview**）添加：

   | 变量名 | 说明 |
   |--------|------|
   | `DEEPSEEK_API_KEY` | DeepSeek API 密钥 |
   | `DEEPSEEK_MODEL` | 例如 `deepseek-chat` |
   | `DEEPSEEK_TIMEOUT_MS` | 可选，默认 `25000` |
   | `DEEPSEEK_MAX_RETRIES` | 可选，默认 `2` |

5. 在 **Deployments** 里对最新部署点 **Redeploy**，使环境变量生效。

### 方式 B：Vercel CLI

```bash
npm i -g vercel
cd ai-industry-workbench
vercel login
vercel
```

首次会引导创建项目；生产环境同样需在 Vercel 网页里配置上述环境变量，或使用 `vercel env add`。

若本机 `vercel login` 报错，可改用 **Token**（适合脚本或非交互环境）：

1. 在 Vercel：**Account Settings → Tokens** 创建 Personal Access Token。
2. 在终端（不要在代码里写死 token）：

```bash
set VERCEL_TOKEN=你的token
npx vercel@latest deploy --prod --yes --token %VERCEL_TOKEN%
```

（PowerShell 可用 `$env:VERCEL_TOKEN="..."`。）

## 技术栈

- Next.js (App Router)
- React + TypeScript
- Tailwind CSS
- shadcn/ui
- lucide-react

