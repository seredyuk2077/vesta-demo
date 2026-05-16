import { NextRequest } from "next/server";
import { generateLawyerBriefing } from "@/lib/gemini";
import { z } from "zod";

const BodySchema = z.object({
  phone: z.string(),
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

export async function POST(request: NextRequest) {
  const parsed = BodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  const briefing = await generateLawyerBriefing(
    parsed.data.exchanges,
    parsed.data.phone,
  );

  return Response.json(briefing);
}
