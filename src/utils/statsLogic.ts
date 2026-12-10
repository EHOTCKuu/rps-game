import type { RoundResult, SessionStats } from '../types';

export function calculateWinrate(stats: SessionStats): number {
	const total = stats.score + stats.losses + stats.draws;
	if (total === 0) return 0;
	return Math.round((stats.score / total) * 100);
}

export function calculateNewStats(stats: SessionStats, result: RoundResult): SessionStats {
	const newStats = { ...stats };

	if (result === 'win') {
		newStats.score += 1;
		newStats.streak += 1;
		newStats.bestStreak = Math.max(newStats.bestStreak, newStats.streak);
	} else {
		if (result === 'lose') newStats.losses += 1;
		if (result === 'draw') newStats.draws += 1;
		newStats.streak = 0;
	}

	return newStats;
}
