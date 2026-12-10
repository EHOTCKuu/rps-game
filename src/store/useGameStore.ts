import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Difficulty, Move, OpponentMode, RoundLog, RoundResult, SessionStats } from '../types';
import { calculateNewStats } from '../utils/statsLogic';

const INITIAL_STATS: SessionStats = {
	score: 0,
	losses: 0,
	draws: 0,
	streak: 0,
	bestStreak: 0,
};

interface GameState {
	mode: OpponentMode;
	difficulty: Difficulty;
	stats: SessionStats;
	logs: RoundLog[];
	history: Move[];
	resultsHistory: RoundResult[];
	isShaking: boolean;
	pendingMove: Move | null;
	lastRound: RoundLog | null;

	setMode: (mode: OpponentMode) => void;
	setDifficulty: (diff: Difficulty) => void;
	setShaking: (isShaking: boolean, move?: Move | null) => void;
	addRound: (round: RoundLog, result: RoundResult, playerMove: Move) => void;
	resetSession: () => void;
}

export const useGameStore = create<GameState>()(
	persist(
		(set) => ({
			mode: 'random',
			difficulty: 'medium',
			stats: INITIAL_STATS,
			logs: [],
			history: [],
			resultsHistory: [],
			isShaking: false,
			pendingMove: null,
			lastRound: null,

			setMode: (mode) => set({ mode }),
			setDifficulty: (difficulty) => set({ difficulty }),

			setShaking: (isShaking, move = null) =>
				set({ isShaking, pendingMove: isShaking ? move : null }),

			addRound: (round, result, playerMove) =>
				set((state) => ({
					stats: calculateNewStats(state.stats, result),
					logs: [...state.logs, round].slice(-5),
					history: [...state.history, playerMove],
					resultsHistory: [...state.resultsHistory, result],
					lastRound: round,
					isShaking: false,
					pendingMove: null,
				})),

			resetSession: () =>
				set({
					stats: INITIAL_STATS,
					logs: [],
					history: [],
					resultsHistory: [],
					isShaking: false,
					pendingMove: null,
					lastRound: null,
				}),
		}),
		{
			name: 'rps-game-storage',
			partialize: (state) => ({
				stats: state.stats,
				logs: state.logs,
				history: state.history,
				resultsHistory: state.resultsHistory,
			}),
		},
	),
);
