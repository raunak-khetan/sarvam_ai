import { generateChatReply } from "@/lib/sarvam/chat";
import { SarvamApiError } from "@/lib/sarvam/client";

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") {
    return Response.json({ error: "This integration test is available only in development." }, { status: 404 });
  }

  let requestBody: unknown;
  try {
    requestBody = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (
    typeof requestBody !== "object" ||
    requestBody === null ||
    !("prompt" in requestBody) ||
    typeof requestBody.prompt !== "string"
  ) {
    return Response.json({ error: "Provide a prompt as text." }, { status: 400 });
  }

  const prompt = requestBody.prompt.trim();
  if (!prompt || prompt.length > 500) {
    return Response.json({ error: "Prompt must contain between 1 and 500 characters." }, { status: 400 });
  }

  const startedAt = Date.now();

  try {
    const result = await generateChatReply(prompt);
    return Response.json({
      ...result,
      elapsedMs: Date.now() - startedAt,
    });
  } catch (error) {
    if (error instanceof SarvamApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}
