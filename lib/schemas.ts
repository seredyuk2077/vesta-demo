import { z } from "zod";

export const NextQuestionSchema = z.object({
  question: z.string().max(200),
  trustSignal: z.string().max(180),
  caseRead: z.string().max(260),
  proofPoint: z.string().max(260),
  reassurance: z.string().max(220),
  urgencyDelta: z.enum(["low", "medium", "high"]),
  shouldWrapUp: z.boolean(),
});
export type NextQuestion = z.infer<typeof NextQuestionSchema>;

export const LawyerBriefingSchema = z.object({
  headline: z.string().max(250),
  urgency: z.enum(["HIGH", "MEDIUM", "LOW"]),
  urgencyRationale: z.string().max(200),
  narrative: z.string(),
  openingQuestions: z.array(z.string()).length(3),
  statuteChips: z.array(z.string()).max(5),
  clientLanguage: z.enum([
    "English",
    "Spanish",
    "Ukrainian",
    "Russian",
    "Other",
    "Unknown",
  ]),
});
export type LawyerBriefing = z.infer<typeof LawyerBriefingSchema>;

export type Exchange = {
  id: string;
  question: string;
  answer: string;
  trustSignal?: string;
  caseRead?: string;
  proofPoint?: string;
  reassurance?: string;
  urgencyDelta?: NextQuestion["urgencyDelta"];
};

export type ReservedSlot = {
  label: string;
  address: string;
  expiresAt: number;
  options: string[];
  selected: string;
};
