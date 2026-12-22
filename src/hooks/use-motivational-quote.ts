import { useCallback, useState } from "react";
import {
  LAST_QUOTE_STORAGE_KEY,
  selectMotivationalQuote,
  type MotivationalQuote,
} from "@/data/quotes";

function readLastQuoteId(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(LAST_QUOTE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveLastQuoteId(id: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(LAST_QUOTE_STORAGE_KEY, id);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function pickAndPersistQuote(previousId: string | null): MotivationalQuote {
  const next = selectMotivationalQuote(previousId);
  saveLastQuoteId(next.id);
  return next;
}

/**
 * Selects a fresh motivational quote once per hook mount (per visit),
 * persisting the chosen ID so the next visit never repeats consecutively.
 */
export function useMotivationalQuote() {
  const [quote, setQuote] = useState<MotivationalQuote>(() =>
    pickAndPersistQuote(readLastQuoteId()),
  );
  const [transitionKey, setTransitionKey] = useState(0);

  const nextQuote = useCallback(() => {
    setQuote((current) => pickAndPersistQuote(current.id));
    setTransitionKey((k) => k + 1);
  }, []);

  return { quote, transitionKey, nextQuote };
}
