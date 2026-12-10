import { describe, it, expect } from 'vitest';
import { getCounterMove, randomMove, smartMoveFromContext } from './botLogic';
import type { Move, Difficulty, RoundResult } from '../types';

describe('botLogic', () => {
	describe('randomMove', () => {
		it('должен возвращать только валидные ходы', () => {
			const validMoves: Move[] = ['rock', 'scissors', 'paper'];
			for (let i = 0; i < 100; i++) {
				expect(validMoves).toContain(randomMove());
			}
		});
	});

	describe('getCounterMove', () => {
		it('камень бьётся бумагой', () => {
			expect(getCounterMove('rock')).toBe('paper');
		});
		it('ножницы бьются камнем', () => {
			expect(getCounterMove('scissors')).toBe('rock');
		});
		it('бумага бьётся ножницами', () => {
			expect(getCounterMove('paper')).toBe('scissors');
		});
	});

	describe('smartMoveFromContext', () => {
		const hardMode: Difficulty = 'hard';

		it('должен возвращать рандом, если история слишком короткая', () => {
			const move = smartMoveFromContext({
				history: ['rock', 'rock'],
				results: ['win', 'win'],
				difficulty: hardMode,
			});
			expect(['rock', 'scissors', 'paper']).toContain(move);
		});

		it('должен подмечать серию одинаковых ходов и контрить её', () => {
			const history: Move[] = ['rock', 'rock', 'rock', 'rock', 'rock'];
			const results: RoundResult[] = ['win', 'win', 'win', 'win', 'win'];

			const move = smartMoveFromContext({
				history,
				results,
				difficulty: hardMode,
			});

			expect(move).toBe('paper');
		});

		it('должен понимать паттерн и контрить следующую бумагу', () => {
			const history: Move[] = [
				'rock',
				'scissors',
				'paper',
				'rock',
				'scissors',
				'paper',
				'rock',
				'scissors',
			];
			const results: RoundResult[] = ['win', 'win', 'win', 'win', 'win', 'win', 'win', 'win'];

			const move = smartMoveFromContext({
				history,
				results,
				difficulty: 'medium',
			});

			expect(move).toBe('scissors');
		});
	});
});
