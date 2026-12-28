import { notFound, redirect } from "next/navigation";
import { isKnownStoryId } from "@/lib/content";

export default async function CompletePage({ params }: PageProps<"/story/[id]/complete">) {
  const { id } = await params;
  if (!isKnownStoryId(id)) {
    notFound();
  }
  redirect(`/story/${id}`);
}
