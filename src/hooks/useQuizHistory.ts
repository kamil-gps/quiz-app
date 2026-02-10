"use client";

import { useState, useEffect, useCallback } from "react";
import { QuizHistoryEntry } from "@/lib/types";
import { getHistory, addToHistory } from "@/lib/storage";

export function useQuizHistory() {
  const [history, setHistory] = useState<QuizHistoryEntry[]>([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const add = useCallback((entry: QuizHistoryEntry) => {
    addToHistory(entry);
    setHistory(getHistory());
  }, []);

  const refresh = useCallback(() => {
    setHistory(getHistory());
  }, []);

  return { history, add, refresh };
}
