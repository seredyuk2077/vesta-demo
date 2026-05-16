import { generateNextQuestion } from "@/lib/gemini";

export async function GET() {
  await generateNextQuestion([
    {
      id: "warmup",
      question: "What happened?",
      answer: "A family member was arrested after a traffic stop.",
    },
  ]);
  return Response.json({ ok: true });
}
