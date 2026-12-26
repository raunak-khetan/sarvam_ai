import { notFound } from "next/navigation";
import LevelPlayer from "@/app/levels/[level]/level-player";
import { allLevels, getLevelByNumber } from "@/lib/content";

export default async function LevelPage({
  params,
}: {
  params: Promise<{ level: string }>;
}) {
  const { level } = await params;
  const levelNumber = Number(level);
  const item = Number.isInteger(levelNumber) ? getLevelByNumber(levelNumber) : null;

  if (!item) {
    notFound();
  }

  return <LevelPlayer levelItem={item} totalLevels={allLevels.length} />;
}
