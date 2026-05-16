import { NextRequest } from "next/server";
import { generateNextQuestion } from "@/lib/gemini";
import { z } from "zod";

const BodySchema = z.object({
  exchanges: z.array(
    z.object({
      id: z.string(),
      question: z.string(),
      answer: z.string(),
      trustSignal: z.string().optional(),
      caseRead: z.string().optional(),
      proofPoint: z.string().optional(),
      reassurance: z.string().optional(),
      urgencyDelta: z.enum(["low", "medium", "high"]).optional(),
    }),
  ),
});

const encoder = new TextEncoder();

function event(type: string, payload: unknown) {
  return encoder.encode(`event: ${type}\ndata: ${JSON.stringify(payload)}\n\n`);
}

async function streamText(
  controller: ReadableStreamDefaultController<Uint8Array>,
  type: "insight" | "proof" | "reassurance" | "trust" | "question",
  text: string,
) {
  for (const char of text) {
    controller.enqueue(event(type, { char }));
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
}

export async function POST(request: NextRequest) {
  const parsed = BodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const result = await generateNextQuestion(parsed.data.exchanges);
        await streamText(controller, "insight", result.caseRead);
        await streamText(controller, "proof", result.proofPoint);
        await streamText(controller, "reassurance", result.reassurance);
        await streamText(controller, "trust", result.trustSignal);
        await streamText(controller, "question", result.question);
        controller.enqueue(
          event("done", {
            urgencyDelta: result.urgencyDelta,
            shouldWrapUp: result.shouldWrapUp,
          }),
        );
      } catch {
        controller.enqueue(
          event("error", {
            message:
              "Daniel's office is reviewing this. Let's keep the key facts together.",
          }),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
