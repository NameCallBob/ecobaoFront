# 環飽 EcoBǎo ｜ 剩食訂購媒合平台（前端 Demo）

> 用更友善的價格，把店家當日的美味餘食送到你手中 — 一起減少食物浪費，吃得安心也吃得環保。

**環飽 EcoBǎo** 是一個以「惜食 × 永續」為核心的剩食（食物餘量）訂購媒合平台，串起在地店家與消費者：店家把當日未售完、品質良好的餐點以優惠價上架，消費者以更低的價格購入，讓每一份食物都能被珍惜。專案為 **純前端作品集 Demo** — 所有資料皆來自前端 seed（`src/data`），並非串接真實後端；下單、庫存、訂單狀態等皆在瀏覽器端以 mock API 模擬。

線上 Demo：**https://namecallbob.github.io/ecobaoFront/**

---

## 技術棧

| 類別 | 技術 |
| --- | --- |
| 建置工具 | [Vite 5](https://vitejs.dev/) |
| 框架 | [React 18](https://react.dev/) |
| 路由 | [React Router v6](https://reactrouter.com/)（HashRouter，適配 GitHub Pages 靜態託管） |
| 樣式 | [Tailwind CSS 3](https://tailwindcss.com/)（自訂 design tokens） |
| 動效 | [Framer Motion](https://www.framer.com/motion/)（遵守 `prefers-reduced-motion`） |
| 圖表 | [Recharts](https://recharts.org/)（店家後台儀表板） |
| 圖示 | [lucide-react](https://lucide.dev/) |

---

## Eco-Fresh 設計系統

以 **Organic Biophilic（清新永續）** 為主軸的設計語彙：

- **色彩語意**：翠綠 `primary (#059669)` 主要 CTA、深綠 `forest` 深色區、暖橙 `accent (#D97706)` 優惠點綴，並具備 `success / warning / danger / info` 狀態色。
- **字體**：標題採 serif（Lora / Noto Serif TC），內文採 sans（Noto Sans TC）；價格數字使用 `tabular` 對齊。
- **質感**：大圓角、柔和陰影（`shadow-soft / card / lift`）、有機曲線。
- **深色模式**：以 `.dark` class 切換，tokens 全面對應。
- **可及性**：對比 ≥ 4.5:1、觸控目標 ≥ 44px、圖片 `alt`、icon-only 按鈕 `aria-label`、表單 `label` 完整。
- **RWD**：mobile-first，斷點 `sm / md / lg`，容器統一使用 `.container-page`。

Design tokens 定義於 `tailwind.config.js` 與 `src/index.css`。

---

## 功能總覽

### 消費者端

- **首頁**：品牌介紹、精選店家、活動與惜食理念。
- **逛剩食（Menu）**：分類 / 關鍵字篩選、店家與餐點瀏覽。
- **店家頁**：店家資訊、餐點、評分與顧客評論。
- **購物車 / 結帳**：多店家分組、優惠券折抵、取貨時段。
- **訂單成功 / 我的訂單**：下單結果與歷史查詢。
- **會員中心**：個人資料與惜食成就。
- **永續活動**：活動列表與詳情。
- **關於 / 常見問題**、**登入 / 註冊**。

### 店家後台（`/#/store-admin`）

- **儀表板**：今日訂單、營收、減少浪費份數、評分等 KPI，及近 7 日趨勢、熱銷商品、剩食福袋占比等圖表。
- **商品管理**：商品列表、新增 / 編輯表單。
- **訂單看板**：進行中訂單狀態流轉（新訂單 → 備餐中 → 待取貨 → 完成）。
- **歷史訂單** 與 **顧客回饋**。

---

## 本機開發

需求：Node.js 20+。

```bash
# 安裝相依套件
npm install

# 啟動開發伺服器（http://localhost:3000）
npm run dev

# 產出正式版靜態檔（輸出至 dist/）
npm run build

# 本機預覽 build 結果
npm run preview
```

---

## 專案結構

```
front/
├─ public/              # 靜態資產（favicon、404.html）
├─ src/
│  ├─ components/
│  │  ├─ ui/            # 基礎 UI 元件（Button、Card、Modal、Input…）
│  │  └─ layout/        # 版面框架（Navbar、Footer、CustomerLayout、StoreLayout）
│  ├─ context/          # 全域狀態（Theme、Toast、Auth、Cart）
│  ├─ data/             # 前端 seed 資料（stores、categories、reviews…）
│  ├─ features/         # 業務元件（StoreCard、ProductCard）
│  ├─ lib/              # 工具（api mock、cn、format、coupon）
│  ├─ pages/
│  │  ├─ customer/      # 消費者端頁面
│  │  └─ store/         # 店家後台頁面
│  ├─ App.jsx           # 路由整合（HashRouter）
│  ├─ main.jsx          # 進入點（AppProviders + createRoot）
│  └─ index.css         # 全域樣式與 design tokens
├─ tailwind.config.js
└─ vite.config.js       # base 於 build 時為 '/ecobaoFront/'
```

匯入別名 `@` 對應 `src`（見 `vite.config.js`）。

---

## 資料來源說明

本專案 **不含真實後端**。所有店家、餐點、評論、活動、訂單與使用者資料皆為 `src/data` 下的前端 seed；`src/lib/api.js` 以 Promise 模擬非同步請求。登入、下單與後台的訂單、KPI 皆為 deterministic 的示意資料，僅供介面展示與作品集用途。

---

## 部署方式

透過 **GitHub Actions** 自動部署至 GitHub Pages：

- 工作流程定義於 `.github/workflows/deploy.yml`，於推送至 `redesign/eco-fresh` 或 `main` 時觸發。
- 步驟：`checkout` → `setup-node@20` → `npm ci` → `npm run build` → 上傳 `dist/` 為 Pages artifact → `deploy-pages`。
- Vite `base` 於 build 階段設為 `/ecobaoFront/`，並採用 HashRouter，深層連結與重新整理皆不需伺服器端重寫。

---

© EcoBǎo 環飽 — 純前端作品集 Demo。
