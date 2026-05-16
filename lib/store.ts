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
  status: IntakeStatus;
  reservedSlot: ReservedSlot | null;
  phone: string;
  briefing: LawyerBriefing | null;
  initialize: (sessionId: string) => void;
  answerCurrentQuestion: (answer: string) => void;
  setNextQuestion: (question: string, trustSignal?: string) => void;
  setStreamingDraft: (draft: { question?: string; trustSignal?: string }) => void;
  startThinking: () => void;
  reserveMorningSlot: () => void;
  requestPhone: () => void;
  setPhone: (phone: string) => void;
  prepareBriefing: () => void;
  confirm: (briefing?: LawyerBriefing | null) => void;
  persist: () => void;
};

function defaultSlot(): ReservedSlot {
  return {
    label: "Tomorrow, 9:00 AM",
    address: "401 W Superior St, Suite 300, Chicago, IL",
    expiresAt: Date.now() + 14 * 60 * 1000,
  };
}

export const useIntakeStore = create<IntakeState>((set, get) => ({
  sessionId: null,
  exchanges: [],
  currentQuestion: FIRST_QUESTION,
  currentTrustSignal: "",
  status: "question",
  reservedSlot: null,
  phone: "",
  briefing: null,
  initialize: (sessionId) => {
    const saved = loadSession(sessionId);
    if (saved) {
      set(saved);
      return;
    }
    set({
      sessionId,
      exchanges: [],
      currentQuestion: FIRST_QUESTION,
      currentTrustSignal: "",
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
    };
    set({
      exchanges: [...state.exchanges, exchange],
      currentQuestion: "",
      currentTrustSignal: "",
      status: "thinking",
    });
    get().persist();
  },
  setNextQuestion: (question, trustSignal = "") => {
    set({ currentQuestion: question, currentTrustSignal: trustSignal, status: "question" });
    get().persist();
  },
  setStreamingDraft: ({ question, trustSignal }) => {
    set((state) => ({
      currentQuestion: question ?? state.currentQuestion,
      currentTrustSignal: trustSignal ?? state.currentTrustSignal,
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
  requestPhone: () => {
    set({
      status: "phone",
      currentQuestion: "What's the best number to reach you in the morning?",
      currentTrustSignal: "",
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
      status: state.status,
      reservedSlot: state.reservedSlot,
      phone: state.phone,
      briefing: state.briefing,
      updatedAt: Date.now(),
    });
  },
}));

export const FIRST_INTAKE_QUESTION = FIRST_QUESTION;
