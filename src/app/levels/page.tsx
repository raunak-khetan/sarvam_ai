import LevelsMap from "@/app/levels/levels-map";
import { allLevels } from "@/lib/content";

export default function LevelsPage() {
  return <LevelsMap levels={allLevels} />;
}
