import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import PhrasePlayer from "./phrase-player";
import { getStoryById, isKnownStoryId } from "@/lib/content";

type LearnPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: LearnPageProps): Promise<Metadata> {
  const { id } = await params;
  const story = getStoryById(id);
  return {
    title: story ? `${story.title.en} words · Apni Boli` : "Apni Boli",
  };
}

export default async function LearnPage({ params }: LearnPageProps) {
  const { id } = await params;
  if (!isKnownStoryId(id)) {
    notFound();
  }

  const story = getStoryById(id);
  if (!story) {
    redirect("/journey");
  }

  return <PhrasePlayer story={story} />;
}
