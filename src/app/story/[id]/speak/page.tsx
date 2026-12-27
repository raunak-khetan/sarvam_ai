import { notFound } from "next/navigation";
import SpeakChallenge from "@/app/story/[id]/speak/speak-challenge";
import { getStoryById } from "@/lib/content";

export default async function SpeakPage({ params }: PageProps<"/story/[id]/speak">) {
  const { id } = await params;
  const story = getStoryById(id);

  if (!story) {
    notFound();
  }

  return <SpeakChallenge story={story} />;
}
