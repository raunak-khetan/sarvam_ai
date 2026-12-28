import { notFound, redirect } from "next/navigation";
import { isKnownStoryId } from "@/lib/content";

export default async function SpeakPage({ params }: PageProps<"/story/[id]/speak">) {
  const { id } = await params;
  if (!isKnownStoryId(id)) {
    notFound();
  }
  redirect(`/story/${id}`);
}
