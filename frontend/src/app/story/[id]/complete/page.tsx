import { notFound } from "next/navigation";
import StoryComplete from "@/app/story/[id]/complete/story-complete";
import { getStoryById } from "@/lib/content";

export default async function CompletePage({ params }: PageProps<"/story/[id]/complete">) {
  const { id } = await params;
  const story = getStoryById(id);

  if (!story) {
    notFound();
  }

  return <StoryComplete story={story} />;
}
