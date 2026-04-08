"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import type { ContentKey, SiteContent, StorageMode } from "@/lib/types";

const contentLabels: Record<ContentKey, string> = {
  about: "關於我",
  experience: "工作經歷",
  certifications: "證照與執照",
  skills: "專長與技能",
  contact: "聯絡資訊"
};

const contentKeys = Object.keys(contentLabels) as ContentKey[];

function toEditors(content: SiteContent) {
  return {
    about: JSON.stringify(content.about, null, 2),
    experience: JSON.stringify(content.experience, null, 2),
    certifications: JSON.stringify(content.certifications, null, 2),
    skills: JSON.stringify(content.skills, null, 2),
    contact: JSON.stringify(content.contact, null, 2)
  } satisfies Record<ContentKey, string>;
}

function parseEditorValue(raw: string) {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export function AdminDashboard() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [storageMode, setStorageMode] = useState<StorageMode>("filesystem");
  const [editors, setEditors] = useState<Record<ContentKey, string>>({
    about: "",
    experience: "",
    certifications: "",
    skills: "",
    contact: ""
  });
  const [statusMessage, setStatusMessage] = useState("");
  const [savingKey, setSavingKey] = useState<ContentKey | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFolder, setSelectedFolder] = useState("general");
  const [uploadPreview, setUploadPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    void bootstrap();
  }, []);

  useEffect(() => {
    if (!selectedFile) {
      setUploadPreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedFile);
    setUploadPreview(previewUrl);

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [selectedFile]);

  async function bootstrap() {
    try {
      const response = await fetch("/api/content", { credentials: "include" });

      if (!response.ok) {
        setAuthenticated(false);
        return;
      }

      const payload = (await response.json()) as { content: SiteContent; storageMode: StorageMode };
      setEditors(toEditors(payload.content));
      setStorageMode(payload.storageMode);
      setAuthenticated(true);
    } catch {
      setStatusMessage("目前無法連線到內容 API，請稍後再試。");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin() {
    setStatusMessage("");

    try {
      const response = await fetch("/api/content", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          action: "authenticate",
          password
        })
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setStatusMessage(payload.error ?? "登入失敗，請確認密碼。");
        return;
      }

      setPassword("");
      setStatusMessage("登入成功，正在載入目前內容。");
      await bootstrap();
    } catch {
      setStatusMessage("登入時發生錯誤，請稍後再試。");
    }
  }

  async function handleLogout() {
    await fetch("/api/content", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      credentials: "include",
      body: JSON.stringify({
        action: "logout"
      })
    });

    setAuthenticated(false);
    setStatusMessage("已登出後台。");
  }

  async function handleSave(key: ContentKey) {
    let parsedValue: unknown;

    try {
      parsedValue = JSON.parse(editors[key]);
    } catch {
      setStatusMessage(`${contentLabels[key]} 的 JSON 格式有誤，請先修正後再儲存。`);
      return;
    }

    setSavingKey(key);
    setStatusMessage("");

    try {
      const response = await fetch("/api/content", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          key,
          value: parsedValue
        })
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setStatusMessage(payload.error ?? "儲存失敗，請稍後再試。");
        return;
      }

      setStatusMessage(`${contentLabels[key]} 已儲存，主網站刷新後會立即讀到最新內容。`);
      router.refresh();
    } catch {
      setStatusMessage("儲存內容時發生錯誤，請稍後再試。");
    } finally {
      setSavingKey(null);
    }
  }

  async function handleUpload() {
    if (!selectedFile) {
      setStatusMessage("請先選擇一張圖片。");
      return;
    }

    setUploading(true);
    setStatusMessage("");
    setUploadedUrl("");

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("folder", selectedFolder);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData
      });

      const payload = (await response.json()) as { error?: string; url?: string };

      if (!response.ok || !payload.url) {
        setStatusMessage(payload.error ?? "圖片上傳失敗。");
        return;
      }

      setUploadedUrl(payload.url);
      setStatusMessage("圖片已上傳，你可以把網址貼回相關 JSON 欄位。");
    } catch {
      setStatusMessage("圖片上傳時發生錯誤，請稍後再試。");
    } finally {
      setUploading(false);
    }
  }

  function handleFileSelection(file: File | null) {
    setSelectedFile(file);
    setUploadedUrl("");
  }

  async function copyUploadedUrl() {
    if (!uploadedUrl) {
      return;
    }

    await navigator.clipboard.writeText(uploadedUrl);
    setStatusMessage("已將圖片網址複製到剪貼簿。");
  }

  if (loading) {
    return (
      <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-20">
        <div className="glass-panel w-full max-w-xl p-8 text-center">
          <p className="text-lg font-medium text-slate-700 dark:text-slate-200">正在檢查管理權限與內容設定...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:py-12">
      <div className="glass-panel mb-8 p-6 md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="section-label">Admin Console</p>
            <h1 className="section-heading">內容與圖片管理後台</h1>
            <p className="section-copy">
              使用單一密碼保護後台，可直接更新 JSON 內容與拖曳上傳圖片，不需要重新部署。
            </p>
          </div>
          {authenticated ? (
            <button type="button" onClick={handleLogout} className="secondary-button">
              登出
            </button>
          ) : null}
        </div>
      </div>

      {!authenticated ? (
        <div className="glass-panel mx-auto max-w-xl p-6 md:p-8">
          <div className="space-y-5">
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                後台密碼
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-accent-400 focus:ring-2 focus:ring-accent-200 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-accent-400 dark:focus:ring-accent-500/20"
                placeholder="輸入 .env 內的 ADMIN_PASSWORD"
              />
            </div>
            <button type="button" onClick={handleLogin} className="primary-button w-full">
              進入後台
            </button>
            <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
              {statusMessage || "登入後即可編輯各 JSON 檔案內容，並上傳個人照片或證照圖片。"}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <StorageModeBanner storageMode={storageMode} />

          <div className="grid gap-8 xl:grid-cols-[1.05fr_0.95fr]">
            <section className="space-y-6">
              {contentKeys.map((key) => (
                <article key={key} className="glass-panel p-5 md:p-6">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">{contentLabels[key]}</h2>
                      <p className="mt-2 text-sm leading-7 text-slate-500 dark:text-slate-400">
                        編輯後會寫回對應內容來源，畫面右側可先檢查預覽結果。
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleSave(key)}
                      disabled={savingKey === key}
                      className="primary-button"
                    >
                      {savingKey === key ? "儲存中..." : `儲存 ${contentLabels[key]}`}
                    </button>
                  </div>
                  <textarea
                    value={editors[key]}
                    onChange={(event) =>
                      setEditors((previous) => ({
                        ...previous,
                        [key]: event.target.value
                      }))
                    }
                    rows={16}
                    className="mt-5 w-full rounded-[26px] border border-slate-200 bg-slate-950 px-4 py-4 font-mono text-sm leading-7 text-slate-100 outline-none transition focus:border-accent-400 focus:ring-2 focus:ring-accent-200 dark:border-white/10 dark:focus:border-accent-400 dark:focus:ring-accent-500/20"
                    spellCheck={false}
                  />
                </article>
              ))}
            </section>

            <aside className="space-y-6">
              <div className="glass-panel p-5 md:p-6">
                <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">圖片拖曳上傳</h2>
                <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
                  上傳前會先顯示預覽。上傳成功後，把回傳網址貼到 `profileImage` 或證照 `image` 欄位即可。
                </p>
                <label className="mt-5 block text-sm font-medium text-slate-700 dark:text-slate-200">目標資料夾</label>
                <select
                  value={selectedFolder}
                  onChange={(event) => setSelectedFolder(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-accent-400 focus:ring-2 focus:ring-accent-200 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-accent-400 dark:focus:ring-accent-500/20"
                >
                  <option value="general">general</option>
                  <option value="profile">profile</option>
                  <option value="certifications">certifications</option>
                </select>

                <div
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setDragActive(false);
                    handleFileSelection(event.dataTransfer.files[0] ?? null);
                  }}
                  className={`mt-5 rounded-[28px] border-2 border-dashed p-6 text-center transition ${
                    dragActive
                      ? "border-accent-400 bg-accent-50/80 dark:bg-accent-500/10"
                      : "border-slate-200 bg-white/70 dark:border-white/10 dark:bg-white/5"
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => handleFileSelection(event.target.files?.[0] ?? null)}
                    className="mx-auto block text-sm text-slate-500 file:mr-4 file:rounded-full file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800 dark:text-slate-400 dark:file:bg-accent-500 dark:file:text-slate-950"
                  />
                  <p className="mt-4 text-sm leading-7 text-slate-500 dark:text-slate-400">
                    把圖片拖進來，或使用上方按鈕選擇檔案。建議使用 JPG、PNG 或 WebP。
                  </p>
                </div>

                {uploadPreview ? (
                  <div className="mt-5 overflow-hidden rounded-[24px] border border-slate-200 dark:border-white/10">
                    <img src={uploadPreview} alt="Upload preview" className="h-64 w-full object-cover" />
                  </div>
                ) : null}

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <button type="button" onClick={() => void handleUpload()} disabled={uploading} className="primary-button">
                    {uploading ? "上傳中..." : "開始上傳"}
                  </button>
                  {uploadedUrl ? (
                    <button type="button" onClick={() => void copyUploadedUrl()} className="secondary-button">
                      複製圖片網址
                    </button>
                  ) : null}
                </div>

                {uploadedUrl ? (
                  <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                    {uploadedUrl}
                  </div>
                ) : null}
              </div>

              {contentKeys.map((key) => (
                <div key={`${key}-preview`} className="glass-panel p-5 md:p-6">
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{contentLabels[key]} 預覽</h3>
                  <div className="mt-4">{renderPreview(key, parseEditorValue(editors[key]))}</div>
                </div>
              ))}
            </aside>
          </div>

          <div className="glass-panel p-5 text-sm leading-7 text-slate-500 dark:text-slate-400">
            {statusMessage || "你可以先在右側確認內容預覽，再儲存到正式網站。"}
          </div>
        </div>
      )}
    </div>
  );
}

function StorageModeBanner({ storageMode }: { storageMode: StorageMode }) {
  if (storageMode === "blob") {
    return (
      <div className="glass-panel border border-accent-200/70 p-5 text-sm leading-7 text-slate-600 dark:border-accent-500/20 dark:text-slate-300">
        目前使用 <strong className="text-slate-900 dark:text-white">Vercel Blob</strong> 做持久化，適合正式部署在 Vercel 後繼續透過後台更新內容。
      </div>
    );
  }

  if (storageMode === "vercel-readonly") {
    return (
      <div className="glass-panel border border-amber-200/70 p-5 text-sm leading-7 text-amber-800 dark:border-amber-500/30 dark:text-amber-200">
        目前偵測到 Vercel 執行環境，但尚未設定 <code className="rounded bg-black/5 px-1.5 py-0.5 dark:bg-white/10">BLOB_READ_WRITE_TOKEN</code>。
        這種情況下前台仍可讀取預設 JSON，但後台的寫入與圖片上傳不會持久化。
      </div>
    );
  }

  return (
    <div className="glass-panel border border-slate-200/70 p-5 text-sm leading-7 text-slate-600 dark:border-white/10 dark:text-slate-300">
      目前使用本機檔案系統儲存內容，更新會直接寫回 <code className="rounded bg-black/5 px-1.5 py-0.5 dark:bg-white/10">content/</code> 與
      <code className="ml-1 rounded bg-black/5 px-1.5 py-0.5 dark:bg-white/10">public/uploads/</code>。
    </div>
  );
}

function renderPreview(key: ContentKey, value: unknown) {
  if (!value) {
    return <p className="text-sm text-rose-500">JSON 格式有誤，暫時無法預覽。</p>;
  }

  if (key === "about") {
    const about = value as SiteContent["about"];

    return (
      <div className="space-y-3">
        <p className="text-lg font-semibold text-slate-900 dark:text-white">{about.name}</p>
        <p className="text-sm text-accent-700 dark:text-accent-300">{about.title}</p>
        <p className="text-sm leading-7 text-slate-500 dark:text-slate-400">{about.tagline}</p>
      </div>
    );
  }

  if (key === "experience") {
    const items = value as SiteContent["experience"];

    return (
      <div className="space-y-3">
        {items.slice(0, 3).map((item) => (
          <div key={`${item.company}-${item.role}`} className="rounded-2xl border border-slate-200/70 p-4 dark:border-white/10">
            <p className="font-medium text-slate-900 dark:text-white">{item.role}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{item.company}</p>
          </div>
        ))}
      </div>
    );
  }

  if (key === "certifications") {
    const items = value as SiteContent["certifications"];

    return (
      <div className="space-y-3">
        {items.slice(0, 3).map((item) => (
          <div key={`${item.name}-${item.date}`} className="rounded-2xl border border-slate-200/70 p-4 dark:border-white/10">
            <p className="font-medium text-slate-900 dark:text-white">{item.name}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{item.issuer}</p>
          </div>
        ))}
      </div>
    );
  }

  if (key === "skills") {
    const skills = value as SiteContent["skills"];

    return (
      <div className="space-y-2 text-sm leading-7 text-slate-500 dark:text-slate-400">
        <p>專業技能：{skills.professionalSkills.length} 項</p>
        <p>軟實力：{skills.softSkills.length} 項</p>
        <p>工具平台：{skills.toolsAndPlatforms.length} 項</p>
      </div>
    );
  }

  const contact = value as SiteContent["contact"];

  return (
    <div className="space-y-2 text-sm leading-7 text-slate-500 dark:text-slate-400">
      <p>Email：{contact.email}</p>
      <p>電話：{contact.phone}</p>
      <p>社群連結：{contact.socials.length} 組</p>
    </div>
  );
}
