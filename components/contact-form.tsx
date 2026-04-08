"use client";

import { FormEvent, useState } from "react";

interface ContactFormProps {
  recipientEmail: string;
}

export function ContactForm({ recipientEmail }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name || !email || !message) {
      setNotice("請先完整填寫姓名、Email 與訊息內容。");
      return;
    }

    const subject = encodeURIComponent(`網站聯絡：${name}`);
    const body = encodeURIComponent(`姓名：${name}\nEmail：${email}\n\n${message}`);

    window.location.href = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
    setNotice("已為你開啟預設郵件程式，你可以直接送出這封訊息。");
  }

  return (
    <form onSubmit={handleSubmit} className="glass-panel space-y-5 p-6 md:p-8">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
          姓名
        </label>
        <input
          id="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-accent-400 focus:ring-2 focus:ring-accent-200 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-accent-400 dark:focus:ring-accent-500/20"
          placeholder="請輸入你的姓名"
        />
      </div>
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Email
        </label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-accent-400 focus:ring-2 focus:ring-accent-200 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-accent-400 dark:focus:ring-accent-500/20"
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label htmlFor="message" className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
          訊息內容
        </label>
        <textarea
          id="message"
          rows={6}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-accent-400 focus:ring-2 focus:ring-accent-200 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-accent-400 dark:focus:ring-accent-500/20"
          placeholder="想聊合作、專案或職涯機會，都可以直接留言。"
        />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" className="primary-button">
          寄出訊息
        </button>
        <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">{notice || "送出後會開啟你的預設郵件程式。"}</p>
      </div>
    </form>
  );
}

