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

const MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"];

const nextQuestionResponseSchema = {
  type: Type.OBJECT,
  properties: {
    question: { type: Type.STRING },
    trustSignal: { type: Type.STRING },
    caseRead: { type: Type.STRING },
    proofPoint: { type: Type.STRING },
    reassurance: { type: Type.STRING },
    urgencyDelta: {
      type: Type.STRING,
      enum: ["low", "medium", "high"],
    },
    shouldWrapUp: { type: Type.BOOLEAN },
  },
  required: [
    "question",
    "trustSignal",
    "caseRead",
    "proofPoint",
    "reassurance",
    "urgencyDelta",
    "shouldWrapUp",
  ],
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
  const all = exchanges.map((exchange) => exchange.answer).join(" ").toLowerCase();
  const step = exchanges.length;
  const has = (words: string[]) =>
    words.some((word) => latest.includes(word) || all.includes(word));

  if (has(["dui", "arrest", "police", "jail", "booked", "trunk", "weapon"])) {
    const trunk = has(["trunk", "gun", "weapon", "firearm", "drugs"]);
    const questions = trunk
      ? [
          "Has he been booked yet, and do you know which district is holding him?",
          "Who owns the car, and who had access to the trunk today?",
          "Did police give anyone an inventory sheet, citation, or property receipt?",
          "Has anyone spoken to officers since the arrest?",
        ]
      : [
          "Has he been booked yet, and do you know which district is holding him?",
          "Was there a breath, blood, or field sobriety test?",
          "Does he have a court date, citation number, or bond information yet?",
          "What is the one fact you are most worried police misunderstood?",
        ];
    return {
      question: questions[Math.min(step - 1, questions.length - 1)],
      trustSignal:
        trunk
          ? "Daniel has handled Cook County defense matters where vehicle access shaped the first review."
          : "Daniel has handled DUI and arrest matters in Cook County for 18 years.",
      caseRead:
        trunk
          ? "This sounds like a late-night arrest where custody status, car ownership, and trunk access may matter immediately."
          : "This sounds like a late-night DUI arrest where booking status and testing details matter before morning.",
      proofPoint:
        trunk
          ? "Daniel has prepared similar Cook County consultations around who controlled a vehicle compartment and when."
          : "Daniel has handled Cook County DUI stops where testing, timing, and officer notes shaped the first strategy call.",
      reassurance:
        "If you keep the facts here, Daniel can start the morning with a timeline instead of a cold call.",
      urgencyDelta: "high",
      shouldWrapUp: exchanges.length >= 4,
    };
  }
  if (has(["immigration", "uscis", "visa", "asylum", "deport", "notice", "green card"])) {
    const questions = [
      "What notice, deadline, or immigration form is involved right now?",
      "What is the exact date on the notice or receipt?",
      "Which family members or sponsors are connected to this matter?",
      "Do you have a copy of the notice Daniel can review tomorrow?",
    ];
    return {
      question: questions[Math.min(step - 1, questions.length - 1)],
      trustSignal:
        "Daniel regularly prepares clients for time-sensitive immigration consultations.",
      caseRead:
        "This looks deadline-driven, so the exact notice and date matter more than a broad summary.",
      proofPoint:
        "Daniel has guided immigration clients through urgent notice reviews and morning document triage.",
      reassurance:
        "Capturing the notice now helps Daniel know what to inspect first tomorrow.",
      urgencyDelta: "medium",
      shouldWrapUp: exchanges.length >= 4,
    };
  }
  if (has(["divorce", "custody", "protective", "order", "spouse", "child"])) {
    const questions = [
      "Is there a court date, protective order, or immediate custody concern?",
      "Are there children involved, and where are they tonight?",
      "What messages, filings, or orders should Daniel review first?",
      "What needs to be stabilized before tomorrow afternoon?",
    ];
    return {
      question: questions[Math.min(step - 1, questions.length - 1)],
      trustSignal:
        "Daniel has guided Chicago families through emergency family-law decisions.",
      caseRead:
        "This sounds emotionally urgent and may turn on timing, messages, and immediate safety concerns.",
      proofPoint:
        "Daniel has prepared emergency family-law consultations where documented messages shaped the first meeting.",
      reassurance:
        "The intake keeps the facts organized so Daniel can focus on priorities in the morning.",
      urgencyDelta: "medium",
      shouldWrapUp: exchanges.length >= 4,
    };
  }
  if (has(["accident", "injury", "insurance", "hospital", "crash"])) {
    const questions = [
      "Where did the incident happen, and has anyone received medical treatment?",
      "Was a report made to police, property management, or an insurer?",
      "Do you have photos, witness names, or claim numbers already?",
      "What deadline or call from insurance is worrying you tonight?",
    ];
    return {
      question: questions[Math.min(step - 1, questions.length - 1)],
      trustSignal:
        "Daniel has prepared injury consultations where early records and photos mattered.",
      caseRead:
        "This sounds like a matter where treatment timing, documentation, and insurer contact need to be preserved.",
      proofPoint:
        "Daniel has helped clients organize accident facts before speaking with insurers or adjusters.",
      reassurance:
        "Keeping the details together tonight helps Daniel separate urgent facts from noise tomorrow.",
      urgencyDelta: step >= 2 ? "medium" : "low",
      shouldWrapUp: exchanges.length >= 4,
    };
  }

  return {
    question: "What is the most urgent thing Daniel should understand before morning?",
    trustSignal:
      "Daniel has handled more than 1,400 matters for Chicago-area clients.",
    caseRead:
      "I can see this is urgent because you are trying to make the right call before normal office hours.",
    proofPoint:
      "Daniel's after-hours consultations work best when the timeline is captured before the morning appointment.",
    reassurance:
      "Answering one more focused question helps Daniel walk in prepared instead of starting from zero.",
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

  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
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
    } catch {
      continue;
    }
  }

  return fallback;
}

export async function generateLawyerBriefing(
  exchanges: Exchange[],
  phone: string,
): Promise<LawyerBriefing> {
  const ai = client();
  const fallback = fallbackBriefing(exchanges, phone);
  if (!ai) return fallback;

  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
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
    } catch {
      continue;
    }
  }

  return fallback;
}
