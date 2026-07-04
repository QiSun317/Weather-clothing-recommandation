# 🌤️ 今天穿什么 · 天气穿搭助手

根据**实时天气**和你的**个人信息**，由 AI（Claude）为你推荐既好看又健康的穿搭；还能随时问一句「今天能穿短袖吗」，AI 会以你的健康为重给出建议。

## ✨ 功能

1. **实时定位 + 天气** —— 浏览器定位获取经纬度，通过 [Open-Meteo](https://open-meteo.com)（免费、无需 key）拿到当前气温、体感、湿度、风速、降水。定位失败可手动输入城市。
2. **首次登录填资料** —— 输入性别、年龄，保存在你自己的浏览器（localStorage），下次自动记住，可随时修改。
3. **AI 穿搭推荐** —— 把天气 + 个人信息交给 Claude，实时返回结构化的穿搭建议：一句话总述 + 若干推荐单品（含插画、名称、理由）+ 健康小贴士。推荐兼顾**审美**与**健康**。
4. **健康问答** —— 问 AI「这样穿行不行」，它会结合天气和你的年龄，把健康放在第一位来回答。

## 🧱 技术栈

- **Next.js 14（App Router）** —— 前后端一体
- **前端**：React + 原生 CSS，浏览器定位 + Open-Meteo
- **后端**：Next API Routes 代理调用 **Claude（`@anthropic-ai/sdk`）**，API key 只在服务端，绝不暴露到浏览器
- **衣物图片**：`public/clothing/*.svg` 一套风格统一的精选插画，AI 只从固定分类里选，图片必定加载

## 🚀 运行

```bash
# 1. 安装依赖（已完成可跳过）
npm install

# 2. 配置 API Key（可选）
cp .env.example .env.local
# 打开 .env.local，填入你的 ANTHROPIC_API_KEY

# 3. 启动
npm run dev
# 打开 http://localhost:3000
```

### 关于 API Key（重要）

- **填了 key**：穿搭推荐和健康问答由 Claude 实时生成（标注「✨ Claude 生成」）。
- **没填 key**：自动使用内置的**规则推荐**降级方案（标注「📐 规则推荐」），页面照样完整可用、可演示。

在 [console.anthropic.com](https://console.anthropic.com) 申请 key，填入 `.env.local`：

```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxx
```

## 📁 目录结构

```
app/
  layout.tsx           全局布局
  page.tsx             主页面（编排：定位→天气→推荐→问答）
  globals.css          样式
  api/
    recommend/route.ts POST 穿搭推荐（Claude，失败/无 key 时降级）
    chat/route.ts      POST 健康问答（Claude，失败/无 key 时降级）
components/
  ProfileForm.tsx      首次登录填资料
  WeatherCard.tsx      天气卡片
  Recommendation.tsx   推荐区
  ClothingCard.tsx     单件衣物卡片（图片 + 名称 + 理由）
  ChatBox.tsx          问答框
lib/
  clothing.ts          衣物分类枚举 + 图片映射
  weather.ts           WMO 天气代码、体感描述等
  clientWeather.ts     浏览器端 Open-Meteo 请求
  claude.ts            Claude 调用（推荐 + 问答）
  fallback.ts          无 key 时的规则推荐/问答
  types.ts             共用类型
public/clothing/*.svg  16 张衣物插画
scripts/gen-clothing.mjs 重新生成插画
```

## 🖼️ 换成真实照片？

把 `public/clothing/<分类>.svg` 换成同名的 `.svg`/`.png`/`.jpg` 即可（并同步改一下 `lib/clothing.ts` 里的后缀），代码逻辑无需改动。

## 🔒 隐私

- 个人信息（性别、年龄）只存在你自己的浏览器 localStorage，不上传服务器保存。
- 位置只用于向 Open-Meteo 查询天气，不做记录。
