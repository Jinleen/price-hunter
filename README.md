# 🔍 Price Hunter - 电商价格监控工具

自动监控淘宝、京东、拼多多、亚马逊等电商平台的商品价格变化。

## 🚀 功能特点

- ✅ 支持多平台：淘宝、京东、拼多多、亚马逊
- ✅ 自动抓取价格
- ✅ 价格历史记录
- ✅ 价格走势图表
- ✅ 简洁现代的界面

## 📦 技术栈

- **前端**: Next.js 15 + Tailwind CSS
- **爬虫**: Playwright
- **数据库**: SQLite (better-sqlite3)
- **部署**: Vercel / 自托管

## 🛠️ 本地开发

```bash
# 安装依赖
npm install

# 安装 Playwright 浏览器
npx playwright install chromium

# 开发模式
npm run dev

# 构建
npm run build

# 生产模式
npm start
```

## 📁 项目结构

```
price-hunter/
├── src/
│   ├── app/              # Next.js 页面和 API
│   │   ├── api/          # API 路由
│   │   ├── product/      # 商品详情页
│   │   └── page.tsx      # 首页
│   └── lib/              # 核心库
│       ├── db.ts         # 数据库操作
│       ├── scraper.ts    # 爬虫模块
│       └── cron.ts       # 定时任务
├── data/                 # SQLite 数据库
└── public/               # 静态资源
```

## 🔧 配置

### 环境变量

创建 `.env.local` 文件：

```env
# 可选：邮件通知
SMTP_HOST=smtp.example.com
SMTP_USER=your-email
SMTP_PASS=your-password

# 可选：推送通知
PUSH_TOKEN=your-push-token
```

### 定时任务

设置 cron job 每小时检查价格：

```bash
# 编辑 crontab
crontab -e

# 添加任务（每小时运行）
0 * * * * cd /path/to/price-hunter && npm run update-prices
```

## 📊 支持的平台

| 平台 | 状态 | 备注 |
|------|------|------|
| 淘宝/天猫 | ✅ | 支持价格抓取 |
| 京东 | ✅ | 支持价格抓取 |
| 拼多多 | ✅ | 支持价格抓取 |
| 亚马逊 | ✅ | 支持价格抓取 |
| 其他 | ⚠️ | 尝试通用抓取 |

## 🚧 待开发功能

- [ ] 价格降价通知（邮件/微信）
- [ ] 价格预测
- [ ] 商品比价
- [ ] 移动端 App
- [ ] 用户账户系统
- [ ] 多语言支持

## 📝 API 文档

### 获取所有商品
```
GET /api/products
```

### 添加商品
```
POST /api/products
Body: { "url": "https://..." }
```

### 获取商品详情
```
GET /api/products/:id
```

## 🔒 注意事项

- 请遵守目标网站的 robots.txt 和服务条款
- 不要频繁请求，避免被限流
- 仅供个人学习和研究使用

## 📄 License

MIT
