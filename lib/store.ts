"use client";

import { create } from "zustand";
import type { Exchange, LawyerBriefing, ReservedSlot } from "@/lib/schemas";
import { loadSession, saveSession } from "@/lib/persistence";

const FIRST_QUESTION =
  "I'm here. Daniel is off-duty until morning, but I'll make sure he's fully briefed before you meet. First, what's happening?";

type IntakeStatus = "question" | "thinking" | "phone" | "briefing" | "confirm";

type IntakeState = {
  sessionId: string | null;
  exchanges: Exchange[];
  currentQuestion: string;
  currentTrustSignal: string;
  currentCaseRead: string;
  currentProofPoint: string;
  currentReassurance: string;
  status: IntakeStatus;
  reservedSlot: ReservedSlot | null;
  phone: string;
  briefing: LawyerBriefing | null;
  initialize: (sessionId: string) => void;
  answerCurrentQuestion: (answer: string) => void;
  setNextQuestion: (payload: {
    question: string;
    trustSignal?: string;
    caseRead?: string;
    proofPoint?: string;
    reassurance?: string;
  }) => void;
  setStreamingDraft: (draft: {
    question?: string;
    trustSignal?: string;
    caseRead?: string;
    proofPoint?: string;
    reassurance?: string;
  }) => void;
  startThinking: () => void;
  reserveMorningSlot: () => void;
  selectSlot: (slot: string) => void;
  requestPhone: () => void;
  setPhone: (phone: string) => void;
  prepareBriefing: () => void;
  confirm: (briefing?: LawyerBriefing | null) => void;
  persist: () => void;
};

function defaultSlot(): ReservedSlot {
  const options = [
    "Tomorrow, 8:30 AM",
    "Tomorrow, 9:00 AM",
    "Tomorrow, 10:30 AM",
    "Tomorrow, 12:15 PM",
  ];
  return {
    label: "Tomorrow, 9:00 AM",
    address: "401 W Superior St, Suite 300, Chicago, IL",
    expiresAt: Date.now() + 14 * 60 * 1000,
    options,
    selected: "Tomorrow, 9:00 AM",
  };
}

export const useIntakeStore = create<IntakeState>((set, get) => ({
  sessionId: null,
  exchanges: [],
  currentQuestion: FIRST_QUESTION,
  currentTrustSignal: "",
  currentCaseRead: "",
  currentProofPoint: "",
  currentReassurance: "",
  status: "question",
  reservedSlot: null,
  phone: "",
  briefing: null,
  initialize: (sessionId) => {
    const saved = loadSession(sessionId);
    if (saved) {
      const slot = saved.reservedSlot
        ? {
            ...defaultSlot(),
            ...saved.reservedSlot,
            options: saved.reservedSlot.options?.length
              ? saved.reservedSlot.options
              : defaultSlot().options,
            selected:
              saved.reservedSlot.selected ||
              saved.reservedSlot.label ||
              defaultSlot().selected,
          }
        : null;
      set({
        ...saved,
        currentCaseRead: saved.currentCaseRead ?? "",
        currentProofPoint: saved.currentProofPoint ?? "",
        currentReassurance: saved.currentReassurance ?? "",
        reservedSlot: slot,
      });
      return;
    }
    set({
      sessionId,
      exchanges: [],
      currentQuestion: FIRST_QUESTION,
      currentTrustSignal: "",
      currentCaseRead: "",
      currentProofPoint: "",
      currentReassurance: "",
      status: "question",
      reservedSlot: null,
      phone: "",
      briefing: null,
    });
    get().persist();
  },
  answerCurrentQuestion: (answer) => {
    const state = get();
    if (!state.sessionId || !answer.trim()) return;
    const exchange: Exchange = {
      id: crypto.randomUUID(),
      question: state.currentQuestion,
      answer: answer.trim(),
      trustSignal: state.currentTrustSignal,
      caseRead: state.currentCaseRead,
      proofPoint: state.currentProofPoint,
      reassurance: state.currentReassurance,
    };
    set({
      exchanges: [...state.exchanges, exchange],
      currentQuestion: "",
      currentTrustSignal: "",
      currentCaseRead: "",
      currentProofPoint: "",
      currentReassurance: "",
      status: "thinking",
    });
    get().persist();
  },
  setNextQuestion: ({
    question,
    trustSignal = "",
    caseRead = "",
    proofPoint = "",
    reassurance = "",
  }) => {
    set({
      currentQuestion: question,
      currentTrustSignal: trustSignal,
      currentCaseRead: caseRead,
      currentProofPoint: proofPoint,
      currentReassurance: reassurance,
      status: "question",
    });
    get().persist();
  },
  setStreamingDraft: ({
    question,
    trustSignal,
    caseRead,
    proofPoint,
    reassurance,
  }) => {
    set((state) => ({
      currentQuestion: question ?? state.currentQuestion,
      currentTrustSignal: trustSignal ?? state.currentTrustSignal,
      currentCaseRead: caseRead ?? state.currentCaseRead,
      currentProofPoint: proofPoint ?? state.currentProofPoint,
      currentReassurance: reassurance ?? state.currentReassurance,
    }));
  },
  startThinking: () => {
    set({ status: "thinking" });
    get().persist();
  },
  reserveMorningSlot: () => {
    const current = get().reservedSlot;
    if (current && current.expiresAt > Date.now()) return;
    set({ reservedSlot: defaultSlot() });
    get().persist();
  },
  selectSlot: (slot) => {
    const current = get().reservedSlot ?? defaultSlot();
    set({
      reservedSlot: {
        ...current,
        label: slot,
        selected: slot,
        expiresAt: Date.now() + 14 * 60 * 1000,
      },
    });
    get().persist();
  },
  requestPhone: () => {
    set({
      status: "phone",
      currentQuestion:
        "Choose the consultation time that works, then leave the best number to reach you.",
      currentTrustSignal:
        "Daniel will receive the timeline before the call, not during it.",
      currentCaseRead: "",
      currentProofPoint: "",
      currentReassurance: "",
    });
    get().reserveMorningSlot();
    get().persist();
  },
  setPhone: (phone) => {
    set({ phone });
    get().persist();
  },
  prepareBriefing: () => {
    set({
      status: "briefing",
      currentQuestion: "Preparing Daniel's morning briefing",
      currentTrustSignal:
        "Your answers are being organized into a concise briefing for Daniel.",
      currentCaseRead:
        "The consultation note will preserve the timeline, people involved, and immediate risks.",
      currentProofPoint:
        "This is the difference between a generic callback and a prepared attorney conversation.",
      currentReassurance:
        "Your slot stays reserved while the briefing is generated.",
    });
    get().persist();
  },
  confirm: (briefing = null) => {
    set({ status: "confirm", briefing });
    get().persist();
  },
  persist: () => {
    const state = get();
    if (!state.sessionId) return;
    saveSession({
      sessionId: state.sessionId,
      exchanges: state.exchanges,
      currentQuestion: state.currentQuestion,
      currentTrustSignal: state.currentTrustSignal,
      currentCaseRead: state.currentCaseRead,
      currentProofPoint: state.currentProofPoint,
      currentReassurance: state.currentReassurance,
      status: state.status,
      reservedSlot: state.reservedSlot,
      phone: state.phone,
      briefing: state.briefing,
      updatedAt: Date.now(),
    });
  },
}));

export const FIRST_INTAKE_QUESTION = FIRST_QUESTION;
