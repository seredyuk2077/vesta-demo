import type { LawyerBriefing, ReservedSlot, Exchange } from "@/lib/schemas";

export type PersistedSession = {
  sessionId: string;
  exchanges: Exchange[];
  currentQuestion: string;
  currentTrustSignal: string;
  currentCaseRead: string;
  currentProofPoint: string;
  currentReassurance: string;
  status: "question" | "thinking" | "phone" | "briefing" | "confirm";
  reservedSlot: ReservedSlot | null;
  phone: string;
  briefing: LawyerBriefing | null;
  updatedAt: number;
};

const SESSION_PREFIX = "vesta-session:";
const LATEST_KEY = "vesta-latest-session";

export function sessionKey(sessionId: string) {
  return `${SESSION_PREFIX}${sessionId}`;
}

export function loadSession(sessionId: string): PersistedSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(sessionKey(sessionId));
    return raw ? (JSON.parse(raw) as PersistedSession) : null;
  } catch {
    return null;
  }
}

export function saveSession(session: PersistedSession) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      sessionKey(session.sessionId),
      JSON.stringify({ ...session, updatedAt: Date.now() }),
    );
    window.localStorage.setItem(LATEST_KEY, session.sessionId);
  } catch {
    // Demo can continue in memory if storage is unavailable.
  }
}

export function latestSessionId() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(LATEST_KEY);
}

export function clearDemoState() {
  if (typeof window === "undefined") return;
  const keys = Object.keys(window.localStorage);
  for (const key of keys) {
    if (key.startsWith(SESSION_PREFIX) || key.startsWith("vesta-")) {
      window.localStorage.removeItem(key);
    }
  }
}
