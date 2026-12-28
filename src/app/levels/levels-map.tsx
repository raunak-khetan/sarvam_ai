"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import {
  getLearnerProfileSnapshot,
  getServerLearnerProfileSnapshot,
  parseLearnerProfile,
  subscribeToLearnerProfile,
} from "@/lib/learner";
import {
  getProgressSnapshot,
  getServerProgressSnapshot,
  isLevelUnlocked,
  parseProgress,
  subscribeToProgress,
} from "@/lib/progress";
import type { LevelItem } from "@/lib/types";

type LevelsMapProps = {
  levels: readonly LevelItem[];
};

const copy = {
  en: {
    backJourney: "Daily Dadi Stories",
    eyebrow: "50-Level Speaking Path",
    title: "Speak your way up!",
    subtitle: "Complete a short speaking challenge with Dadi to unlock the next stepping stone.",
    cleared: (done: number, total: number) => `${done} of ${total} levels cleared`,
    chapter: (num: number, name: string) => `Chapter ${num}: ${name}`,
    playNext: (num: number) => `Play Level ${num}`,
  },
  hi: {
    backJourney: "दादी की कहानियाँ",
    eyebrow: "50-लेवल बोलने की यात्रा",
    title: "बोलते जाओ, आगे बढ़ो!",
    subtitle: "अगला लेवल खोलने के लिए दादी के साथ हर गुजराती वाक्य बोलो।",
    cleared: (done: number, total: number) => `${total} में से ${done} लेवल पूरे`,
    chapter: (num: number, name: string) => `अध्याय ${num}: ${name}`,
    playNext: (num: number) => `लेवल ${num} खेलें`,
  },
} as const;

export default function LevelsMap({ levels }: LevelsMapProps) {
  const router = useRouter();
  const savedProfile = useSyncExternalStore(
    subscribeToLearnerProfile,
    getLearnerProfileSnapshot,
    getServerLearnerProfileSnapshot,
  );
  const savedProgress = useSyncExternalStore(
    subscribeToProgress,
    getProgressSnapshot,
    getServerProgressSnapshot,
  );

  const profile = parseLearnerProfile(savedProfile);
  const progress = parseProgress(savedProgress);

  useEffect(() => {
    if (!profile) router.replace("/onboarding");
  }, [profile, router]);

  if (!profile) {
    return (
      <main className="app-shell app-loading" aria-live="polite">
        Loading your 50-level path…
      </main>
    );
  }

  const language = profile.supportLanguage;
  const text = copy[language];
  const doneCount = progress.completedLevels.length;
  const nextLevel =
    levels.find((item) => isLevelUnlocked(item.level, progress) && !progress.completedLevels.includes(item.level))
      ?.level ?? 1;

  const chapters = [1, 2, 3, 4, 5].map((chapterNum) => {
    const items = levels.filter((item) => item.chapter === chapterNum);
    return {
      chapterNum,
      title: items[0]?.chapterTitle[language] ?? "",
      items,
    };
  });

  return (
    <main className="learn-shell">
      <header className="app-header">
        <Link className="wordmark app-wordmark" href="/" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </Link>
        <Link className="settings-link" href="/journey">
          {text.backJourney}
        </Link>
      </header>

      <div className="levels-container">
        <section className="levels-hero">
          <div className="levels-hero-copy">
            <p className="eyebrow">{text.eyebrow}</p>
            <h1>{text.title}</h1>
            <p>{text.subtitle}</p>
            <div className="levels-hero-actions">
              <Link className="button app-primary-button learn-next" href={`/levels/${nextLevel}`}>
                {text.playNext(nextLevel)} <span aria-hidden="true">→</span>
              </Link>
              <span className="levels-count-pill">{text.cleared(doneCount, levels.length)}</span>
            </div>
          </div>
          <div className="levels-hero-dadi">
            <Image src="/ai%20dadi.png" alt="Dadi cheering you on" width={140} height={140} />
          </div>
        </section>

        <div className="chapters-stack">
          {chapters.map((chapter) => (
            <section className="chapter-board" key={chapter.chapterNum}>
              <h2 className="chapter-title">{text.chapter(chapter.chapterNum, chapter.title)}</h2>
              <div className="levels-path">
                {chapter.items.map((item, idx) => {
                  const completed = progress.completedLevels.includes(item.level);
                  const unlocked = isLevelUnlocked(item.level, progress);
                  const isCurrent = unlocked && !completed && item.level === nextLevel;
                  const rowShift = idx % 4 === 1 ? "level-slot--right" : idx % 4 === 3 ? "level-slot--left" : "";

                  return (
                    <div className={`level-slot ${rowShift}`} key={item.id}>
                      {unlocked ? (
                        <Link
                          href={`/levels/${item.level}`}
                          className={`level-node ${
                            completed
                              ? "level-node--done"
                              : isCurrent
                                ? "level-node--current"
                                : "level-node--open"
                          }`}
                          aria-label={`Level ${item.level}: ${item.meaning[language]}`}
                        >
                          <span className="level-node-num">{item.level}</span>
                          <span className="level-node-badge" aria-hidden="true">
                            {completed ? "★" : "▶"}
                          </span>
                        </Link>
                      ) : (
                        <span
                          className="level-node level-node--locked"
                          aria-label={`Level ${item.level} locked`}
                        >
                          <span className="level-node-num">{item.level}</span>
                          <span className="level-node-badge" aria-hidden="true">
                            🔒
                          </span>
                        </span>
                      )}
                      <span className="level-node-caption">{item.meaning[language]}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
