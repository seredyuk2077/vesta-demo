import { GoogleGenAI, Type } from "@google/genai";
import {
  LawyerBriefingSchema,
  NextQuestionSchema,
  type Exchange,
  type LawyerBriefing,
  type NextQuestion,
} from "@/lib/schemas";
import {
  buildLawyerBriefingPrompt,
  buildNextQuestionPrompt,
  SHARED_SYSTEM_PROMPT,
} from "@/lib/prompts";

const MODEL = "gemini-2.0-flash";

const nextQuestionResponseSchema = {
  type: Type.OBJECT,
  properties: {
    question: { type: Type.STRING },
    trustSignal: { type: Type.STRING },
    urgencyDelta: {
      type: Type.STRING,
      enum: ["low", "medium", "high"],
    },
    shouldWrapUp: { type: Type.BOOLEAN },
  },
  required: ["question", "trustSignal", "urgencyDelta", "shouldWrapUp"],
};

const lawyerBriefingResponseSchema = {
  type: Type.OBJECT,
  properties: {
    headline: { type: Type.STRING },
    urgency: { type: Type.STRING, enum: ["HIGH", "MEDIUM", "LOW"] },
    urgencyRationale: { type: Type.STRING },
    narrative: { type: Type.STRING },
    openingQuestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    statuteChips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    clientLanguage: {
      type: Type.STRING,
      enum: ["English", "Spanish", "Ukrainian", "Russian", "Other", "Unknown"],
    },
  },
  required: [
    "headline",
    "urgency",
    "urgencyRationale",
    "narrative",
    "openingQuestions",
    "statuteChips",
    "clientLanguage",
  ],
};

function client() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

function parseJson<T>(text: string, fallback: T) {
  try {
    return JSON.parse(text) as T;
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(text.slice(start, end + 1)) as T;
    }
    return fallback;
  }
}

export function fallbackNextQuestion(exchanges: Exchange[]): NextQuestion {
  const latest = exchanges.at(-1)?.answer.toLowerCase() ?? "";
  if (latest.includes("dui") || latest.includes("arrest")) {
    return {
      question: "Has he been booked yet, and do you know which district is holding him?",
      trustSignal:
        "Daniel has handled DUI and arrest matters in Cook County for 18 years.",
      urgencyDelta: "high",
      shouldWrapUp: exchanges.length >= 4,
    };
  }
  if (latest.includes("immigration") || latest.includes("uscis")) {
    return {
      question: "What notice, deadline, or immigration form is involved right now?",
      trustSignal:
        "Daniel regularly prepares clients for time-sensitive immigration consultations.",
      urgencyDelta: "medium",
      shouldWrapUp: exchanges.length >= 4,
    };
  }
  if (latest.includes("divorce") || latest.includes("custody")) {
    return {
      question: "Is there a court date, protective order, or immediate custody concern?",
      trustSignal:
        "Daniel has guided Chicago families through emergency family-law decisions.",
      urgencyDelta: "medium",
      shouldWrapUp: exchanges.length >= 4,
    };
  }
  return {
    question: "What is the most urgent thing Daniel should understand before morning?",
    trustSignal:
      "Daniel has handled more than 1,400 matters for Chicago-area clients.",
    urgencyDelta: exchanges.length >= 3 ? "medium" : "low",
    shouldWrapUp: exchanges.length >= 4,
  };
}

export function fallbackBriefing(
  exchanges: Exchange[],
  phone: string,
): LawyerBriefing {
  const first = exchanges[0]?.answer || "Client requested after-hours help.";
  return {
    headline: `After-hours consultation requested for an urgent Chicago legal matter from ${phone || "new client"}.`,
    urgency: exchanges.length >= 3 ? "HIGH" : "MEDIUM",
    urgencyRationale:
      "The client contacted the office after hours and requested a morning consultation.",
    narrative: `The prospective client reached Daniel's site after hours and described: ${first}

The intake captured ${exchanges.length} factual responses. Daniel should verify the timeline, current location of any involved person, agency contact, and whether a court or administrative deadline has been mentioned.

The client appears worried about what may happen before morning. Start by grounding the conversation, confirming names and dates, and clarifying what Daniel can review immediately.`,
    openingQuestions: [
      "Who is directly involved, and where is that person right now?",
      "What documents, notices, citations, or booking information do you have?",
      "What changed tonight that made this feel urgent?",
    ],
    statuteChips: ["After-hours intake", "Cook County", "Consultation"],
    clientLanguage: "English",
  };
}

export async function generateNextQuestion(
  exchanges: Exchange[],
): Promise<NextQuestion> {
  const ai = client();
  const fallback = fallbackNextQuestion(exchanges);
  if (!ai) return fallback;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: "user",
        parts: [{ text: buildNextQuestionPrompt(exchanges) }],
      },
    ],
    config: {
      systemInstruction: SHARED_SYSTEM_PROMPT,
      temperature: 0.45,
      responseMimeType: "application/json",
      responseSchema: nextQuestionResponseSchema,
    },
  });

  return NextQuestionSchema.parse(parseJson(response.text ?? "", fallback));
}

export async function generateLawyerBriefing(
  exchanges: Exchange[],
  phone: string,
): Promise<LawyerBriefing> {
  const ai = client();
  const fallback = fallbackBriefing(exchanges, phone);
  if (!ai) return fallback;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: [
      {
        role: "user",
        parts: [{ text: buildLawyerBriefingPrompt(exchanges, phone) }],
      },
    ],
    config: {
      systemInstruction: SHARED_SYSTEM_PROMPT,
      temperature: 0.35,
      responseMimeType: "application/json",
      responseSchema: lawyerBriefingResponseSchema,
    },
  });

  return LawyerBriefingSchema.parse(parseJson(response.text ?? "", fallback));
}
