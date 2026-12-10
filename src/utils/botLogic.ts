import type { Difficulty, Move, RoundResult } from '../types';

const MOVES: Move[] = ['rock', 'scissors', 'paper'];

const BEATS: Record<Move, Move> = {
	rock: 'paper',
	scissors: 'rock',
	paper: 'scissors',
};

export interface SmartContext {
	history: Move[];
	results: RoundResult[];
	difficulty: Difficulty;
}

export function randomMove(): Move {
	return MOVES[Math.floor(Math.random() * MOVES.length)];
}

export function getCounterMove(target: Move): Move {
	return BEATS[target];
}

interface Prediction {
	move: Move;
	weight: number;
}

interface DifficultyConfig {
	minHistory: number;
	noise: number;
	decay: number;
	maxOrder: number;
	enableResultPatterns: boolean;
	enableStreakDetection: boolean;
	enableDriftDetection: boolean;
}

const CONFIGS: Record<Difficulty, DifficultyConfig> = {
	easy: {
		minHistory: 5,
		noise: 0.35,
		decay: 1,
		maxOrder: 1,
		enableResultPatterns: false,
		enableStreakDetection: false,
		enableDriftDetection: false,
	},
	medium: {
		minHistory: 4,
		noise: 0.15,
		decay: 0.9,
		maxOrder: 2,
		enableResultPatterns: true,
		enableStreakDetection: true,
		enableDriftDetection: false,
	},
	hard: {
		minHistory: 3,
		noise: 0.05,
		decay: 0.85,
		maxOrder: 3,
		enableResultPatterns: true,
		enableStreakDetection: true,
		enableDriftDetection: true,
	},
};

interface WeightedCounts {
	rock: number;
	scissors: number;
	paper: number;
	total: number;
}

function emptyCounts(): WeightedCounts {
	return { rock: 0, scissors: 0, paper: 0, total: 0 };
}

function addCount(counts: WeightedCounts, move: Move, w: number) {
	counts[move] += w;
	counts.total += w;
}

function pickBest(counts: WeightedCounts): { move: Move; confidence: number } | null {
	if (counts.total <= 0) return null;
	let best: Move = 'rock';
	let bestVal = -1;
	MOVES.forEach((m) => {
		if (counts[m] > bestVal) {
			bestVal = counts[m];
			best = m;
		}
	});
	if (bestVal <= 0) return null;
	return { move: best, confidence: bestVal / counts.total };
}

function frequencyPrediction(history: Move[], decay: number): Prediction | null {
	if (history.length < 3) return null;
	const counts = emptyCounts();
	for (let i = 0; i < history.length; i += 1) {
		const age = history.length - 1 - i;
		const w = decay === 1 ? 1 : Math.pow(decay, age);
		addCount(counts, history[i], w);
	}
	const best = pickBest(counts);
	if (!best) return null;
	return { move: best.move, weight: best.confidence * 1.0 };
}

function patternPrediction(history: Move[], order: number, decay: number): Prediction | null {
	if (history.length <= order) return null;
	const suffix = history.slice(history.length - order);
	const counts = emptyCounts();
	let occurrences = 0;

	for (let i = 0; i <= history.length - order - 1; i += 1) {
		let matches = true;
		for (let j = 0; j < order; j += 1) {
			if (history[i + j] !== suffix[j]) {
				matches = false;
				break;
			}
		}
		if (matches && i + order < history.length) {
			const age = history.length - 1 - (i + order);
			const w = decay === 1 ? 1 : Math.pow(decay, age);
			addCount(counts, history[i + order], w);
			occurrences += 1;
		}
	}

	if (occurrences < 2) return null;
	const best = pickBest(counts);
	if (!best) return null;
	const orderBonus = 1 + order * 0.15;
	return { move: best.move, weight: best.confidence * orderBonus };
}

function resultPatternPrediction(
	history: Move[],
	results: RoundResult[],
	decay: number,
): Prediction | null {
	if (history.length < 4 || results.length < history.length - 1) return null;

	const lastResult = results[results.length - 1];
	const counts = emptyCounts();
	let occurrences = 0;

	for (let i = 0; i < history.length - 1; i += 1) {
		if (results[i] === lastResult) {
			const age = history.length - 1 - (i + 1);
			const w = decay === 1 ? 1 : Math.pow(decay, age);
			addCount(counts, history[i + 1], w);
			occurrences += 1;
		}
	}

	if (occurrences < 2) return null;
	const best = pickBest(counts);
	if (!best) return null;
	return { move: best.move, weight: best.confidence * 0.9 };
}

function streakDetectionPrediction(history: Move[]): Prediction | null {
	if (history.length < 3) return null;
	const last = history[history.length - 1];
	let streak = 1;
	for (let i = history.length - 2; i >= 0; i -= 1) {
		if (history[i] === last) streak += 1;
		else break;
	}
	if (streak >= 3) {
		return { move: last, weight: 0.7 + Math.min(streak - 3, 3) * 0.1 };
	}
	return null;
}

function driftDetection(history: Move[]): boolean {
	if (history.length < 8) return false;
	const half = Math.floor(history.length / 2);
	const first = history.slice(0, half);
	const second = history.slice(half);

	const dist = (arr: Move[]) => {
		const d: Record<Move, number> = { rock: 0, scissors: 0, paper: 0 };
		arr.forEach((m) => {
			d[m] += 1;
		});
		return {
			rock: d.rock / arr.length,
			scissors: d.scissors / arr.length,
			paper: d.paper / arr.length,
		};
	};

	const d1 = dist(first);
	const d2 = dist(second);

	const distance =
		Math.abs(d1.rock - d2.rock) +
		Math.abs(d1.scissors - d2.scissors) +
		Math.abs(d1.paper - d2.paper);

	return distance > 0.8;
}

export function smartMoveFromContext(context: SmartContext): Move {
	const { history, results, difficulty } = context;
	const cfg = CONFIGS[difficulty];

	if (history.length < cfg.minHistory) {
		return randomMove();
	}

	const drift = cfg.enableDriftDetection && driftDetection(history);
	const effectiveHistory = drift ? history.slice(-5) : history;
	const effectiveResults = drift ? results.slice(-5) : results;

	const predictions: Prediction[] = [];

	const freq = frequencyPrediction(effectiveHistory, cfg.decay);
	if (freq) predictions.push(freq);

	const maxOrder = drift ? 1 : cfg.maxOrder;
	for (let order = 1; order <= maxOrder; order += 1) {
		const p = patternPrediction(effectiveHistory, order, cfg.decay);
		if (p) predictions.push(p);
	}

	if (cfg.enableResultPatterns) {
		const rp = resultPatternPrediction(effectiveHistory, effectiveResults, cfg.decay);
		if (rp) predictions.push(rp);
	}

	if (cfg.enableStreakDetection) {
		const sp = streakDetectionPrediction(effectiveHistory);
		if (sp) predictions.push(sp);
	}

	if (predictions.length === 0) return randomMove();

	const scoreMap: Record<Move, number> = { rock: 0, scissors: 0, paper: 0 };
	predictions.forEach((p) => {
		scoreMap[getCounterMove(p.move)] += p.weight;
	});

	if (Math.random() < cfg.noise) {
		return randomMove();
	}

	let best: Move = 'rock';
	let bestScore = -1;
	MOVES.forEach((m) => {
		if (scoreMap[m] > bestScore) {
			bestScore = scoreMap[m];
			best = m;
		}
	});

	return bestScore > 0 ? best : randomMove();
}
