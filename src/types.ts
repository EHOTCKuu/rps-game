export type Move = 'rock' | 'scissors' | 'paper';

export type RoundResult = 'win' | 'lose' | 'draw';

export type OpponentMode = 'random' | 'smart';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface LeaderboardEntry {
	id: string;
	name: string;
	score: number;
	isPlayer: boolean;
}

export interface RoundLog {
	playerMove: Move;
	botMove: Move;
	result: RoundResult;
}

export interface SessionStats {
	score: number;
	losses: number;
	draws: number;
	streak: number;
	bestStreak: number;
}
