import { notFound, redirect } from "next/navigation";
import StoryIntro from "./story-intro";
import { getStoryById, isKnownStoryId } from "@/lib/content";

type StoryPageProps = {
  params: Promise<{ id: string }>;
};

export default async function StoryPage({ params }: StoryPageProps) {
  const { id } = await params;
  if (!isKnownStoryId(id)) {
    notFound();
  }

  const story = getStoryById(id);
  if (!story) {
    redirect("/journey");
  }

  return <StoryIntro story={story} />;
}
