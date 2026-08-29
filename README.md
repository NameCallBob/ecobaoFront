# 環飽 EcoBǎo ｜ 剩食訂購媒合平台（前端 Demo）

> 用更友善的價格，把店家當日的美味餘食送到你手中 — 一起減少食物浪費，吃得安心也吃得環保。

**環飽 EcoBǎo** 是一個以「惜食 × 永續」為核心的剩食（食物餘量）訂購媒合平台，串起在地店家與消費者：店家把當日未售完、品質良好的餐點以優惠價上架，消費者以更低的價格購入，讓每一份食物都能被珍惜。專案為 **純前端作品集 Demo** — 所有資料皆來自前端 seed（`src/data`），並非串接真實後端；下單、庫存、訂單狀態等皆在瀏覽器端以 mock API 模擬。

線上 Demo：**https://namecallbob.github.io/ecobaoFront/**
（純前端、無需後端，開啟即可完整操作：逛剩食 → 加入購物車 → 套用折價券 → 結帳 → 查訂單）

---

## 畫面預覽

| 首頁 | 逛剩食 |
| --- | --- |
| ![首頁](docs/screenshots/home.png) | ![逛剩食](docs/screenshots/menu.png) |

| 店家頁 | 購物車（多店家分組 + 折價券） |
| --- | --- |
| ![店家頁](docs/screenshots/store-detail.png) | ![購物車](docs/screenshots/cart.png) |

| 店家後台 · 儀表板 | 店家後台 · 訂單看板 |
| --- | --- |
| ![店家後台儀表板](docs/screenshots/store-dashboard.png) | ![店家後台訂單](docs/screenshots/store-orders.png) |

<p align="center">
  <img src="docs/screenshots/mobile-menu.png" alt="行動裝置版逛剩食頁" width="320">
  <br>
  <em>mobile-first，同一套版面在手機上的樣子</em>
</p>

其餘畫面（永續活動、商品管理）見 [`docs/screenshots/`](docs/screenshots)。
所有截圖皆由 `npm run build` 的產物實際擷取（1440×900 / 390×844）。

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

## 架構總覽

沒有後端,所以整個資料流是單向且完全在瀏覽器內收斂的:

```
src/data/*.js          seed 資料(店家、商品、評論、活動、折價券…)
      │                 ← 唯一的「事實來源」,純資料、無邏輯
      ▼
src/lib/api.js         mock API 層
      │                 ← async + 隨機延遲模擬網路;回傳深拷貝隔離 seed;
      │                   訂單寫入 localStorage。頁面只認得這一層,
      │                   日後要接真後端只需替換此檔。
      ▼
src/context/*.jsx      跨頁狀態(Cart / Auth / Theme / Toast)
      │                 ← 購物車金額計算與持久化都在 CartContext
      ▼
src/pages/**           頁面(customer / store 兩區)
      │
      ▼
src/features/*.jsx     業務元件(StoreCard、ProductCard)
src/components/ui/*    無業務知識的基礎元件(Button、Card、Modal…)
```

幾個刻意的設計決定:

- **路由用 HashRouter**:GitHub Pages 是純靜態託管,沒有伺服器端 rewrite;
  用 hash 路由才能讓深層連結與重新整理都正常運作。
- **api 層一律回傳深拷貝**:避免頁面 mutate 到 seed 造成跨頁污染,
  行為更接近真的打 API(`src/lib/api.test.js` 有對應測試把關)。
- **折抵金額不快取**:購物車只存折價券「代碼」,金額每次依當下小計重新驗算,
  小計變動(改數量、刪商品)後折抵不會失真。
- **狀態持久化在 localStorage**:重新整理不會掉購物車與訂單,
  且所有存取都包 try/catch,隱私模式或配額滿時退回預設值而不是整頁崩潰。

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

# 程式碼檢查（ESLint）
npm run lint
```

> `npm run preview` 的實際網址是 `http://localhost:4173/ecobaoFront/`——
> build 階段的 `base` 為 `/ecobaoFront/`（見 `vite.config.js`），根路徑 `/` 會是 404。

---

## 測試

以 [Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/) 撰寫，
執行環境為 jsdom，不需要啟動伺服器或任何後端。

```bash
# 跑一次全部測試
npm test

# 監看模式（開發時）
npm run test:watch
```

目前共 **119 個測試 / 7 個檔案**，涵蓋：

| 檔案 | 測什麼 |
| --- | --- |
| `src/lib/format.test.js` | 金額、折數、剩食倒數、日期等顯示邏輯的邊界值 |
| `src/lib/api.test.js` | mock API 的篩選 / 排序 / 深拷貝隔離、折價券驗算、下單與訂單持久化 |
| `src/lib/coupon.test.js` | 折價券跨頁暫存，含 localStorage 失效（隱私模式、配額滿）的容錯 |
| `src/lib/cn.test.js` | Tailwind class 合併與覆寫規則 |
| `src/context/CartContext.test.jsx` | 購物車增減、門檻折抵、折抵上限封頂、localStorage 還原與毀損容錯 |
| `src/data/seed.test.js` | seed 資料完整性：id 唯一、外鍵有效、價格 / 庫存 / 取貨時段自洽 |
| `src/features/ProductCard.test.jsx` | 商品卡渲染、售完停用、加入購物車、快覽 Modal 與鍵盤操作 |

由於本專案沒有後端可作為資料契約，`seed.test.js` 就扮演 schema 驗證的角色
（例如「每個商品的 `storeId` 都必須指向存在的店家」、「剩食價一定低於原價」）。

測試設定見 `vitest.config.js`；共用的 jsdom polyfill 見 `src/test/setup.js`。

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
│  ├─ test/             # 測試共用設定（jsdom polyfill）
│  ├─ pages/
│  │  ├─ customer/      # 消費者端頁面
│  │  └─ store/         # 店家後台頁面
│  ├─ App.jsx           # 路由整合（HashRouter）
│  ├─ main.jsx          # 進入點（AppProviders + createRoot）
│  └─ index.css         # 全域樣式與 design tokens
├─ docs/screenshots/    # README 使用的畫面截圖
├─ tailwind.config.js
├─ vite.config.js       # base 於 build 時為 '/ecobaoFront/'
└─ vitest.config.js     # 測試設定（jsdom）
```

測試檔與被測程式放在一起（`*.test.js` / `*.test.jsx`），不另開 `__tests__` 目錄。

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

## 授權與素材說明

本 repo 尚未附上 `LICENSE` 檔案,預設保留所有權利;若要開放他人使用,請自行加上授權條款。

- 店家、餐點、評論、活動與使用者資料皆為**虛構的示範資料**,不含任何真實個資。
- 商品與活動圖片取自 [Unsplash](https://unsplash.com/),依其授權用於本作品集展示。
- 圖示來自 [lucide](https://lucide.dev/)(ISC License)。

---

© EcoBǎo 環飽 — 純前端作品集 Demo。
