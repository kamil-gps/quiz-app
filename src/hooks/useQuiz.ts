"use client";

import { useState, useCallback, useRef } from "react";
import { Quiz, QuizAnswer } from "@/lib/types";
import { checkAnswer } from "@/lib/utils";

interface QuizState {
  currentIndex: number;
  answers: QuizAnswer[];
  isAnswered: boolean;
  isCorrect: boolean | null;
  selectedIndex: number | null;
  selectedAnswer: string;
  score: number;
  startTime: number;
  questionStartTime: number;
}

export function useQuiz(quiz: Quiz | null) {
  const [state, setState] = useState<QuizState>({
    currentIndex: 0,
    answers: [],
    isAnswered: false,
    isCorrect: null,
    selectedIndex: null,
    selectedAnswer: "",
    score: 0,
    startTime: Date.now(),
    questionStartTime: Date.now(),
  });

  const textInputRef = useRef<string>("");

  const currentQuestion = quiz?.questions[state.currentIndex] ?? null;
  const isLastQuestion = quiz ? state.currentIndex >= quiz.questions.length - 1 : false;
  const totalQuestions = quiz?.questions.length ?? 0;
  const progress = totalQuestions > 0 ? (state.currentIndex / totalQuestions) * 100 : 0;

  const submitAnswer = useCallback(
    (answer: string, index?: number) => {
      if (!currentQuestion || state.isAnswered) return;

      const isCorrect =
        currentQuestion.type === "multiple_choice"
          ? index === currentQuestion.correctIndex
          : checkAnswer(answer, currentQuestion.correctAnswer, currentQuestion.acceptableAnswers);

      const timeSpent = Math.round((Date.now() - state.questionStartTime) / 1000);

      const quizAnswer: QuizAnswer = {
        questionId: currentQuestion.id,
        selectedAnswer: answer,
        selectedIndex: index,
        isCorrect,
        attempts: 1,
        timeSpent,
      };

      setState((prev) => ({
        ...prev,
        isAnswered: true,
        isCorrect,
        selectedIndex: index ?? null,
        selectedAnswer: answer,
        score: isCorrect ? prev.score + 1 : prev.score,
        answers: [...prev.answers, quizAnswer],
      }));
    },
    [currentQuestion, state.isAnswered, state.questionStartTime]
  );

  const nextQuestion = useCallback(() => {
    setState((prev) => ({
      ...prev,
      currentIndex: prev.currentIndex + 1,
      isAnswered: false,
      isCorrect: null,
      selectedIndex: null,
      selectedAnswer: "",
      questionStartTime: Date.now(),
    }));
    textInputRef.current = "";
  }, []);

  const resetQuiz = useCallback(() => {
    setState({
      currentIndex: 0,
      answers: [],
      isAnswered: false,
      isCorrect: null,
      selectedIndex: null,
      selectedAnswer: "",
      score: 0,
      startTime: Date.now(),
      questionStartTime: Date.now(),
    });
    textInputRef.current = "";
  }, []);

  const getTotalTime = useCallback(() => {
    return Math.round((Date.now() - state.startTime) / 1000);
  }, [state.startTime]);

  return {
    ...state,
    currentQuestion,
    isLastQuestion,
    totalQuestions,
    progress,
    textInputRef,
    submitAnswer,
    nextQuestion,
    resetQuiz,
    getTotalTime,
  };
}
