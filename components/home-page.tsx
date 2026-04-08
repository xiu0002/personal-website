"use client";

import { AnimatePresence, animate, motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { ContactForm } from "@/components/contact-form";
import { ThemeToggle } from "@/components/theme-toggle";
import type { CertificationItem, HeroStat, SiteContent, SkillItem } from "@/lib/types";

interface HomePageProps {
  content: SiteContent;
}

const navigationItems = [
  { href: "#about", label: "關於我" },
  { href: "#experience", label: "經歷" },
  { href: "#certifications", label: "證照" },
  { href: "#skills", label: "技能" },
  { href: "#contact", label: "聯絡" }
];

const fallbackHeroStats: HeroStat[] = [
  {
    value: "3+",
    label: "年工作經歷",
    countTarget: 3,
    suffix: "+"
  },
  {
    value: "3",
    label: "張專業證照",
    countTarget: 3
  },
  {
    value: "8",
    label: "項熟練工具",
    countTarget: 8
  },
  {
    value: "24/7",
    label: "彈性遠端協作"
  }
];

const revealTransition = {
  duration: 0.65,
  ease: [0.22, 1, 0.36, 1]
} as const;

const tagToneMap = {
  indigo: {
    label:
      "border border-indigo-200/80 bg-indigo-100/90 text-indigo-800 shadow-sm shadow-indigo-900/5 hover:bg-indigo-200 dark:border-indigo-400/20 dark:bg-indigo-400/15 dark:text-indigo-100 dark:hover:bg-indigo-400/25",
    eyebrow: "text-indigo-700 dark:text-indigo-300"
  },
  teal: {
    label:
      "border border-teal-200/80 bg-teal-100/90 text-teal-800 shadow-sm shadow-teal-900/5 hover:bg-teal-200 dark:border-teal-400/20 dark:bg-teal-400/15 dark:text-teal-100 dark:hover:bg-teal-400/25",
    eyebrow: "text-teal-700 dark:text-teal-300"
  },
  violet: {
    label:
      "border border-violet-200/80 bg-violet-100/90 text-violet-800 shadow-sm shadow-violet-900/5 hover:bg-violet-200 dark:border-violet-400/20 dark:bg-violet-400/15 dark:text-violet-100 dark:hover:bg-violet-400/25",
    eyebrow: "text-violet-700 dark:text-violet-300"
  }
} as const;

export function HomePage({ content }: HomePageProps) {
  const { about, experience, certifications, skills, contact } = content;
  const biographyParagraphs = about.biography.split(/\n\s*\n/).filter(Boolean);
  const heroStats = about.heroStats?.length ? about.heroStats : fallbackHeroStats;
  const heroStatsRef = useRef<HTMLDivElement | null>(null);
  const heroStatsInView = useInView(heroStatsRef, {
    once: true,
    amount: 0.55
  });
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 300);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  function handleScrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  return (
    <div className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px] bg-grid bg-[size:42px_42px] opacity-[0.04] dark:opacity-[0.08]" />
      <div className="pointer-events-none absolute left-[-15%] top-32 -z-10 h-72 w-72 rounded-full bg-accent-300/30 blur-3xl dark:bg-accent-500/20" />
      <div className="pointer-events-none absolute right-[-10%] top-48 -z-10 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/20" />

      <header className="sticky top-0 z-50 px-4 pt-4">
        <div className="mx-auto max-w-7xl">
          <div className="glass-panel flex items-center justify-between px-4 py-3 md:px-6">
            <a href="#top" className="font-display text-sm font-semibold tracking-[0.18em] text-slate-900 dark:text-white">
              {about.name}
            </a>
            <nav className="hidden items-center gap-6 md:flex">
              {navigationItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm text-slate-600 transition hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-3">
              <a href={about.resumeUrl} className="secondary-button hidden sm:inline-flex">
                查看履歷
              </a>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-7xl px-4 pb-24">
        <section className="flex min-h-[calc(100vh-88px)] items-center py-16 md:py-24">
          <div className="grid w-full gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <motion.div
              initial={{ opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={revealTransition}
              className="max-w-3xl"
            >
              <p className="eyebrow">Personal Portfolio</p>
              <h1 className="mt-6 text-balance font-display text-5xl font-semibold tracking-tight text-slate-950 dark:text-white md:text-7xl">
                {about.name}
              </h1>
              <p className="mt-5 text-xl font-medium text-accent-700 dark:text-accent-300 md:text-2xl">{about.title}</p>
              <p className="mt-6 max-w-2xl text-balance text-lg leading-8 text-slate-600 dark:text-slate-300 md:text-xl">
                {about.tagline}
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <a href={about.resumeUrl} className="primary-button">
                  查看履歷
                </a>
                <a href="#contact" className="secondary-button">
                  聯絡我
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...revealTransition, delay: 0.12 }}
              className="glass-panel overflow-hidden p-6 shadow-glow md:p-8"
            >
              <div ref={heroStatsRef} className="grid gap-4 sm:grid-cols-2">
                {heroStats.map((stat, index) => (
                  <StatsCard key={`${stat.label}-${stat.value}`} stat={stat} index={index} shouldAnimate={heroStatsInView} />
                ))}
              </div>
              <div className="mt-6 rounded-[24px] bg-slate-950 px-6 py-5 text-white dark:bg-white dark:text-slate-950">
                <p className="text-sm uppercase tracking-[0.24em] text-white/70 dark:text-slate-500">Focus</p>
                <p className="mt-4 text-lg leading-8">
                  擅長把目標拆成可執行路線圖，協助團隊在策略、流程與溝通之間找到平衡。
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        <SectionIntro
          id="about"
          label="About"
          title="關於我與自傳"
          description="這裡以較完整的文字呈現個人背景、專業養成與工作價值觀，方便你快速掌握合作風格。"
        >
          <div className="grid gap-8 lg:grid-cols-[0.78fr_1.22fr]">
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={revealTransition}
              className="glass-panel overflow-hidden p-4"
            >
              <div className="overflow-hidden rounded-[24px]">
                <img
                  src={about.profileImage}
                  alt={`${about.name} 的個人照片`}
                  className="h-[420px] w-full object-cover"
                />
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ ...revealTransition, delay: 0.08 }}
              className="glass-panel p-7 md:p-10"
            >
              <div className="space-y-6">
                {biographyParagraphs.map((paragraph) => (
                  <p key={paragraph} className="text-base leading-8 text-slate-600 dark:text-slate-300 md:text-lg">
                    {paragraph}
                  </p>
                ))}
              </div>
            </motion.div>
          </div>
        </SectionIntro>

        <SectionIntro
          id="experience"
          label="Experience"
          title="工作經歷時間軸"
          description="以垂直時間軸整理歷年職務與角色變化，幫助訪客快速理解成長路徑與實務範圍。"
        >
          <div className="relative ml-3 border-l border-slate-200/80 dark:border-white/10">
            {experience.map((item, index) => (
              <motion.article
                key={`${item.company}-${item.role}-${item.startDate}`}
                initial={{ opacity: 0, x: 28 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ ...revealTransition, delay: index * 0.06 }}
                className="relative mb-8 pl-8 last:mb-0"
              >
                <span className="absolute -left-[11px] top-8 h-5 w-5 rounded-full border-4 border-white bg-accent-500 shadow-lg shadow-accent-500/30 dark:border-slate-950" />
                <div className="glass-panel p-6 md:p-7">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm font-medium uppercase tracking-[0.2em] text-accent-700 dark:text-accent-300">
                        {item.startDate} - {item.endDate}
                      </p>
                      <h3 className="mt-3 text-2xl font-semibold text-slate-900 dark:text-white">{item.role}</h3>
                      <p className="mt-2 text-base font-medium text-slate-500 dark:text-slate-400">{item.company}</p>
                    </div>
                  </div>
                  <p className="mt-5 text-base leading-8 text-slate-600 dark:text-slate-300">{item.description}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </SectionIntro>

        <SectionIntro
          id="certifications"
          label="Credentials"
          title="證照與執照"
          description="使用卡片式排列呈現專業認證，讓網站兼具個人品牌與實績可信度。"
        >
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {certifications.map((certification, index) => (
              <CertificationCard
                key={`${certification.name}-${certification.date}`}
                certification={certification}
                index={index}
              />
            ))}
          </div>
        </SectionIntro>

        <SectionIntro
          id="skills"
          label="Capabilities"
          title="專長與技能"
          description="改以 Tag Cloud 呈現能力分布，讓核心技能一眼可辨，同時保留三大能力面向的層次感。"
        >
          <div className="grid gap-6 xl:grid-cols-3">
            <SkillTagCloud
              title="專業技能"
              description="聚焦策略規劃、流程改善與專案執行。"
              items={skills.professionalSkills}
              tone="indigo"
            />
            <SkillTagCloud
              title="溝通能力"
              description="呈現跨團隊合作、溝通協調與領導引導能力。"
              items={skills.softSkills}
              tone="teal"
            />
            <SkillTagCloud
              title="工具與平台"
              description="整理日常常用平台與工作協作工具。"
              items={skills.toolsAndPlatforms}
              tone="violet"
            />
          </div>
        </SectionIntro>

        <SectionIntro
          id="contact"
          label="Contact"
          title="聯絡我"
          description="無論是合作邀約、專案顧問、履歷交流或職涯對談，都歡迎透過表單或社群與我聯繫。"
        >
          <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
            <motion.aside
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={revealTransition}
              className="glass-panel p-7 md:p-8"
            >
              <div className="space-y-6">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-accent-700 dark:text-accent-300">Email</p>
                  <a
                    href={`mailto:${contact.email}`}
                    className="mt-2 block text-lg font-semibold text-slate-900 transition hover:text-accent-700 dark:text-white dark:hover:text-accent-300"
                  >
                    {contact.email}
                  </a>
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-accent-700 dark:text-accent-300">電話</p>
                  <a
                    href={`tel:${contact.phone}`}
                    className="mt-2 block text-lg font-semibold text-slate-900 transition hover:text-accent-700 dark:text-white dark:hover:text-accent-300"
                  >
                    {contact.phone}
                  </a>
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-accent-700 dark:text-accent-300">地點</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{contact.location}</p>
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-accent-700 dark:text-accent-300">狀態</p>
                  <p className="mt-2 text-base leading-8 text-slate-600 dark:text-slate-300">{contact.availability}</p>
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-accent-700 dark:text-accent-300">社群連結</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {contact.socials.map((social) => (
                      <a key={social.href} href={social.href} target="_blank" rel="noreferrer" className="secondary-button">
                        {social.label}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </motion.aside>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ ...revealTransition, delay: 0.08 }}
            >
              <ContactForm recipientEmail={contact.email} />
            </motion.div>
          </div>
        </SectionIntro>
      </main>

      <AnimatePresence>
        {showBackToTop ? (
          <motion.button
            type="button"
            onClick={handleScrollToTop}
            aria-label="回到頁面頂端"
            initial={{ opacity: 0, y: 18, scale: 0.84 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.84 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-accent-600 text-2xl font-semibold text-white shadow-xl shadow-accent-950/20 transition hover:bg-accent-700"
          >
            <span aria-hidden="true">↑</span>
          </motion.button>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function SectionIntro({
  id,
  label,
  title,
  description,
  children
}: {
  id: string;
  label: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="py-14 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={revealTransition}
      >
        <span className="section-label">{label}</span>
        <h2 className="section-heading">{title}</h2>
        <p className="section-copy">{description}</p>
      </motion.div>
      <div className="mt-10">{children}</div>
    </section>
  );
}

function StatsCard({
  stat,
  index,
  shouldAnimate
}: {
  stat: HeroStat;
  index: number;
  shouldAnimate: boolean;
}) {
  const countTarget = stat.countTarget;
  const suffix = stat.suffix ?? (typeof countTarget === "number" ? stat.value.replace(String(countTarget), "") : "");
  const [displayValue, setDisplayValue] = useState<number>(0);

  useEffect(() => {
    if (typeof countTarget !== "number" || !shouldAnimate) {
      return;
    }

    const controls = animate(0, countTarget, {
      duration: 1.5,
      ease: "easeOut",
      delay: index * 0.08,
      onUpdate(latest) {
        setDisplayValue(Math.round(latest));
      }
    });

    return () => {
      controls.stop();
    };
  }, [countTarget, index, shouldAnimate]);

  return (
    <div className="rounded-[24px] border border-slate-200/70 bg-white/80 p-5 dark:border-white/10 dark:bg-white/5">
      {typeof countTarget === "number" ? (
        <p className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
          {displayValue}
          {suffix}
        </p>
      ) : (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={shouldAnimate ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.4, ease: "easeOut", delay: 0.16 }}
          className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white"
        >
          {stat.value}
        </motion.p>
      )}
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
    </div>
  );
}

function CertificationCard({
  certification,
  index
}: {
  certification: CertificationItem;
  index: number;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ ...revealTransition, delay: index * 0.06 }}
      className="glass-panel overflow-hidden"
    >
      <div className="border-b border-slate-200/60 p-5 dark:border-white/10">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 dark:bg-white/10">
            {certification.image ? (
              <img src={certification.image} alt={certification.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-lg font-semibold text-slate-500 dark:text-slate-300">證照</span>
            )}
          </div>
          <div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{certification.name}</h3>
            <p className="mt-2 text-sm font-medium uppercase tracking-[0.18em] text-accent-700 dark:text-accent-300">
              {certification.issuer}
            </p>
          </div>
        </div>
      </div>
      <div className="p-5">
        <p className="text-sm text-slate-500 dark:text-slate-400">取得日期</p>
        <p className="mt-2 text-base font-medium text-slate-900 dark:text-white">{certification.date}</p>
      </div>
    </motion.article>
  );
}

function SkillTagCloud({
  title,
  description,
  items,
  tone
}: {
  title: string;
  description: string;
  items: SkillItem[];
  tone: keyof typeof tagToneMap;
}) {
  const styles = tagToneMap[tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={revealTransition}
      className="glass-panel p-6 md:p-7"
    >
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-2xl font-semibold text-slate-900 dark:text-white">{title}</h3>
        <span className={`text-sm font-medium uppercase tracking-[0.18em] ${styles.eyebrow}`}>Tag Cloud</span>
      </div>
      <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">{description}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        {items.map((skill) => (
          <motion.span
            key={skill.name}
            whileHover={{ scale: 1.06, y: -2 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={`inline-flex items-center rounded-full px-4 py-2 font-medium ${getTagSizeClass(skill.level)} ${styles.label}`}
          >
            {skill.name}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}

function getTagSizeClass(level: number) {
  if (level >= 90) {
    return "text-base";
  }

  if (level >= 84) {
    return "text-sm";
  }

  return "text-xs";
}
