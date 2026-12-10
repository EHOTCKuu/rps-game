import {useCallback, useEffect, useState} from 'react';
import type {LeaderboardEntry} from '../types';
import {DEFAULT_PLAYERS} from '../data/defaultPlayers';

const STORAGE_KEY = 'rps_leaderboard_v1';

function loadFromStorage(): LeaderboardEntry[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return DEFAULT_PLAYERS;
		const parsed = JSON.parse(raw) as LeaderboardEntry[];
		if (!Array.isArray(parsed)) return DEFAULT_PLAYERS;
		const sorted = [...parsed].sort((a, b) => b.score - a.score).slice(0, 10);
		if (sorted.length !== 10) return DEFAULT_PLAYERS;
		return sorted;
	} catch {
		return DEFAULT_PLAYERS;
	}
}

export function useLeaderboard() {
	const [entries, setEntries] = useState<LeaderboardEntry[]>(loadFromStorage);

	useEffect(() => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
	}, [entries]);

	const canEnterTop10 = useCallback(
		(score: number): boolean => {
			if (score <= 0) return false;
			const last = entries[entries.length - 1];
			return score > last.score;
		},
		[entries],
	);

	const addEntry = useCallback((name: string, score: number): void => {
		const newEntry: LeaderboardEntry = {
			id: `player-${Date.now()}`,
			name: name.trim() || 'Игрок',
			score,
			isPlayer: true,
		};
		setEntries((prev) => {
			return [...prev, newEntry].sort((a, b) => b.score - a.score).slice(0, 10);
		});
	}, []);

	const resetLeaderboard = useCallback(() => {
		setEntries(DEFAULT_PLAYERS.map((p) => ({...p})));
	}, []);

	return {entries, canEnterTop10, addEntry, resetLeaderboard};
}
