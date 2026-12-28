import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { isKnownStoryId } from "@/lib/content";

type LearnPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: LearnPageProps): Promise<Metadata> {
  await params;
  return {
    title: `Story board · Apni Boli`,
  };
}

export default async function LearnPage({ params }: LearnPageProps) {
  const { id } = await params;
  if (!isKnownStoryId(id)) {
    notFound();
  }

  redirect(`/story/${id}`);
}
