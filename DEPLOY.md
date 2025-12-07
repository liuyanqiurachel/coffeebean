# 🚀 部署指南

恭喜！你的咖啡豆管家应用已经准备好了。以下是部署到 Vercel 的详细步骤。

## 📋 部署前准备

### 1. 确保代码已提交到 Git

```bash
# 初始化 Git（如果还没有）
git init

# 添加所有文件
git add .

# 提交代码
git commit -m "Initial commit: Coffee Bean Manager"
```

### 2. 推送到 GitHub

1. 在 GitHub 上创建一个新仓库（例如：`coffeebean-manager`）
2. 将代码推送到 GitHub：

```bash
git remote add origin https://github.com/你的用户名/coffeebean-manager.git
git branch -M main
git push -u origin main
```

## 🌐 部署到 Vercel（推荐）

### 方法一：通过 Vercel 网站（最简单）

1. **访问 Vercel**
   - 打开 [https://vercel.com](https://vercel.com)
   - 使用 GitHub 账号登录（如果没有账号，先注册）

2. **导入项目**
   - 点击 "Add New..." → "Project"
   - 选择你刚创建的 GitHub 仓库
   - 点击 "Import"

3. **配置项目**
   - **Framework Preset**: Next.js（会自动检测）
   - **Root Directory**: `./`（默认）
   - **Build Command**: `npm run build`（默认）
   - **Output Directory**: `.next`（默认）

4. **添加环境变量**
   在 "Environment Variables" 部分，添加以下两个变量：
   
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://nnrleuglsdrbxstbuuij.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ucmxldWdsc2RyYnhzdGJ1dWlqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUxMTA5NDEsImV4cCI6MjA4MDY4Njk0MX0.I9mJXpvoVj5nltt7cS0eeGKa6qZqOS7mpJqWsGA8sow
   ```
   
   ⚠️ **重要**：请使用你自己的 Supabase 密钥，不要直接复制上面的！

5. **部署**
   - 点击 "Deploy" 按钮
   - 等待 1-2 分钟，部署完成
   - 你会得到一个类似 `https://your-app.vercel.app` 的 URL

### 方法二：通过 Vercel CLI

1. **安装 Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **登录 Vercel**
   ```bash
   vercel login
   ```

3. **部署**
   ```bash
   vercel
   ```
   
   按照提示操作：
   - 是否链接到现有项目？选择 "No"
   - 项目名称：输入 `coffeebean` 或你喜欢的名称
   - 是否覆盖设置？选择 "No"
   - 环境变量会在部署过程中提示你输入

4. **生产环境部署**
   ```bash
   vercel --prod
   ```

## ✅ 部署后检查

部署完成后，请检查：

1. **访问你的网站**
   - 打开 Vercel 提供的 URL
   - 确认页面正常加载

2. **测试功能**
   - ✅ 首页列表是否显示
   - ✅ 点击添加按钮，弹窗是否正常
   - ✅ 尝试添加一条咖啡豆记录
   - ✅ 图片上传是否正常
   - ✅ 编辑和删除功能是否正常

3. **检查环境变量**
   - 在 Vercel Dashboard → Settings → Environment Variables
   - 确认两个环境变量都已正确设置

## 🔄 更新部署

每次你推送代码到 GitHub 后，Vercel 会自动重新部署：

```bash
git add .
git commit -m "更新说明"
git push
```

Vercel 会自动检测到更改并触发新的部署。

## 🌍 自定义域名（可选）

1. 在 Vercel Dashboard 中，进入你的项目
2. 点击 "Settings" → "Domains"
3. 添加你的自定义域名（例如：`coffeebean.yourdomain.com`）
4. 按照提示配置 DNS 记录

## 📱 其他部署选项

### Netlify

1. 访问 [https://netlify.com](https://netlify.com)
2. 连接 GitHub 仓库
3. 构建设置：
   - Build command: `npm run build`
   - Publish directory: `.next`
4. 添加环境变量（同 Vercel）

### 自托管（VPS/服务器）

```bash
# 构建生产版本
npm run build

# 启动生产服务器
npm start
```

需要配置：
- Node.js 18+ 环境
- PM2 或其他进程管理器
- Nginx 反向代理（推荐）
- SSL 证书（Let's Encrypt）

## 🐛 常见问题

### 问题 1: 构建失败

**解决方案**：
- 检查环境变量是否正确设置
- 查看 Vercel 构建日志
- 确保所有依赖都已安装

### 问题 2: 图片上传失败

**解决方案**：
- 确认 Supabase Storage bucket `bean-images` 已创建
- 确认 Storage RLS 策略已正确配置
- 检查环境变量中的 Supabase URL 和 Key

### 问题 3: 数据库连接失败

**解决方案**：
- 确认 Supabase 项目状态正常
- 检查 RLS 策略是否允许公开访问
- 验证 API Key 是否正确

## 🎉 完成！

部署完成后，你的应用就可以通过互联网访问了！

**分享你的应用**：
- 将 Vercel 提供的 URL 分享给朋友
- 可以添加到手机主屏幕（PWA 体验）

---

**需要帮助？**
- Vercel 文档：https://vercel.com/docs
- Next.js 文档：https://nextjs.org/docs
- Supabase 文档：https://supabase.com/docs

