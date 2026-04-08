# 個人介紹與作品集網站

這是一個使用 Next.js App Router、Tailwind CSS、Framer Motion 與 JSON 內容檔案建立的個人品牌網站範本，包含前台展示頁與 `/admin` 後台管理頁面。

## 主要功能

- 首頁 Hero、關於我、自傳、工作經歷時間軸、證照、技能、聯絡區塊
- 深色模式切換與行動裝置優先的響應式版型
- `/admin` 後台密碼驗證
- 可直接編輯 `content/*.json`
- 圖片拖曳上傳與上傳前預覽
- 本機模式下直接寫入 `content/` 與 `public/uploads/`
- Vercel 部署時可透過 `BLOB_READ_WRITE_TOKEN` 切換到 Vercel Blob 做持久化

## 啟動方式

```bash
npm install
npm run dev
```

後台密碼預設讀取 `.env` 內的 `ADMIN_PASSWORD`。

## 內容檔案

- `content/about.json`
- `content/experience.json`
- `content/certifications.json`
- `content/skills.json`
- `content/contact.json`

## Vercel 部署注意事項

若你要部署到 Vercel，建議在專案環境變數加入：

```bash
ADMIN_PASSWORD=your-password
BLOB_READ_WRITE_TOKEN=your-vercel-blob-token
```

沒有設定 `BLOB_READ_WRITE_TOKEN` 時，前台仍可讀取預設 JSON，但後台的內容儲存與圖片上傳無法在 Vercel 執行環境中永久保留。
