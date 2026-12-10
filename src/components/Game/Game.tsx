import { useCallback, useEffect, useRef, useState, useMemo, lazy, Suspense } from 'react';
import type { Difficulty, Move, RoundResult } from '../../types';
import { randomMove, smartMoveFromContext } from '../../utils/botLogic';
import { useGameStore } from '../../store/useGameStore';
import { Button } from '../Button/Button';
import styles from './Game.module.scss';
import { Card } from '../Card/Card';
import { calculateWinrate } from '../../utils/statsLogic';

const NameModal = lazy(() =>
	import('../NameModal/NameModal').then((m) => ({ default: m.NameModal })),
);

interface Props {
	canEnterTop10: (score: number) => boolean;
	onSaveScore: (name: string, score: number) => void;
}

const MOVE_LABELS: Record<Move, string> = { rock: 'Камень', scissors: 'Ножницы', paper: 'Бумага' };
const MOVE_EMOJI: Record<Move, string> = { rock: '🪨', scissors: '✂️', paper: '📄' };
const RESULT_LABELS: Record<RoundResult, string> = {
	win: 'Победа',
	lose: 'Поражение',
	draw: 'Ничья',
};

function resolveResult(player: Move, bot: Move): RoundResult {
	if (player === bot) return 'draw';
	const wins: Record<Move, Move> = { rock: 'scissors', scissors: 'paper', paper: 'rock' };
	return wins[player] === bot ? 'win' : 'lose';
}

export function Game({ canEnterTop10, onSaveScore }: Props) {
	const {
		mode,
		difficulty,
		stats,
		logs,
		history,
		resultsHistory,
		isShaking,
		pendingMove,
		lastRound,
		setMode,
		setDifficulty,
		setShaking,
		addRound,
		resetSession,
	} = useGameStore();

	const [showModal, setShowModal] = useState(false);
	const [showSummary, setShowSummary] = useState(false);
	const timeoutRef = useRef<number | null>(null);

	useEffect(() => {
		return () => {
			if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
		};
	}, []);

	const playRound = useCallback(
		(playerMove: Move) => {
			if (isShaking) return;

			const botMove =
				mode === 'smart'
					? smartMoveFromContext({ history, results: resultsHistory, difficulty })
					: randomMove();

			setShaking(true, playerMove);

			timeoutRef.current = window.setTimeout(() => {
				const result = resolveResult(playerMove, botMove);
				const round = { playerMove, botMove, result };
				addRound(round, result, playerMove);
			}, 450);
		},
		[history, isShaking, mode, resultsHistory, difficulty, setShaking, addRound],
	);

	const handleEndGame = () => {
		if (canEnterTop10(stats.score)) setShowModal(true);
		else setShowSummary(true);
	};

	const handleSaveName = (name: string) => {
		onSaveScore(name, stats.score);
		resetSession();
		setShowModal(false);
	};

	const handleReset = () => {
		resetSession();
		setShowSummary(false);
	};

	const winrate = useMemo(() => calculateWinrate(stats), [stats]);
	const disabled = isShaking || showModal || showSummary;

	return (
		<Card className={`${styles.card} ${isShaking ? styles.locked : ''}`}>
			<div className={styles.modeRow}>
				<span className={styles.modeLabel}>Оппонент:</span>
				<div className={styles.modeSwitch}>
					<Button
						variant="ghost"
						className={mode === 'random' ? styles.modeActive : ''}
						onClick={() => setMode('random')}
					>
						Случайный выбор
					</Button>
					<Button
						variant="ghost"
						className={mode === 'smart' ? styles.modeActive : ''}
						onClick={() => setMode('smart')}
					>
						Умный ИИ
					</Button>
				</div>
			</div>

			{mode === 'smart' && (
				<div className={styles.modeRow}>
					<span className={styles.modeLabel}>Сложность:</span>
					<div className={styles.modeSwitch}>
						{(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
							<Button
								key={d}
								variant="ghost"
								className={difficulty === d ? styles.modeActive : ''}
								onClick={() => setDifficulty(d)}
							>
								{d === 'easy' ? 'Лёгкий' : d === 'medium' ? 'Средний' : 'Сложный'}
							</Button>
						))}
					</div>
				</div>
			)}

			<div className={`${styles.arena} ${isShaking ? styles.shaking : ''}`}>
				<div className={styles.side}>
					<span className={styles.sideLabel}>Вы</span>
					<div className={styles.moveBox}>
						{pendingMove || lastRound
							? MOVE_EMOJI[pendingMove ?? lastRound!.playerMove]
							: '❔'}
					</div>
				</div>
				<div className={styles.vs}>vs</div>
				<div className={styles.side}>
					<span className={styles.sideLabel}>Бот</span>
					<div className={styles.moveBox}>
						{isShaking ? '❔' : lastRound ? MOVE_EMOJI[lastRound.botMove] : '❔'}
					</div>
				</div>
			</div>

			<div className={styles.resultRow}>
				{isShaking && <span className={styles.resultPending}>Бот думает…</span>}
				{!isShaking && lastRound && (
					<span
						key={`${lastRound.playerMove}-${lastRound.botMove}`}
						className={`${styles.result} ${styles.resultShow} ${styles[lastRound.result]}`}
					>
						{RESULT_LABELS[lastRound.result]}
					</span>
				)}
			</div>

			<div className={styles.moves}>
				{(['rock', 'scissors', 'paper'] as Move[]).map((move) => (
					<Button
						key={move}
						variant="move"
						disabled={disabled}
						onClick={() => playRound(move)}
					>
						<span className={styles.moveEmoji}>{MOVE_EMOJI[move]}</span>
						<span className={styles.moveText}>{MOVE_LABELS[move]}</span>
					</Button>
				))}
			</div>

			<div className={styles.statsGrid}>
				<div className={styles.stat}>
					<span className={styles.statValue}>{stats.score}</span>
					<span className={styles.statLabel}>Победы</span>
				</div>
				<div className={styles.stat}>
					<span className={styles.statValue}>{stats.losses}</span>
					<span className={styles.statLabel}>Поражения</span>
				</div>
				<div className={styles.stat}>
					<span className={styles.statValue}>{stats.draws}</span>
					<span className={styles.statLabel}>Ничьи</span>
				</div>
				<div className={styles.stat}>
					<span
						className={`${styles.statValue} ${stats.streak >= 3 ? styles.streakActive : ''}`}
					>
						{stats.streak}
					</span>
					<span className={styles.statLabel}>Серия</span>
				</div>
				<div className={styles.stat}>
					<span className={styles.statValue}>{winrate}%</span>
					<span className={styles.statLabel}>Винрейт</span>
				</div>
			</div>

			{logs.length > 0 && (
				<div className={styles.log}>
					<h3 className={styles.logTitle}>Последние раунды</h3>
					<ul className={styles.logList}>
						{logs.map((log, i) => (
							<li key={i} className={styles.logItem}>
								<span>{MOVE_EMOJI[log.playerMove]}</span>
								<span className={styles.logVs}>vs</span>
								<span>{MOVE_EMOJI[log.botMove]}</span>
								<span className={`${styles.logResult} ${styles[log.result]}`}>
									{RESULT_LABELS[log.result]}
								</span>
							</li>
						))}
					</ul>
				</div>
			)}

			<Button variant="primary" size="lg" onClick={handleEndGame} disabled={isShaking}>
				Завершить игру
			</Button>

			{showSummary && (
				<div className={styles.summary}>
					<p className={styles.summaryText}>
						Игра окончена. Ваш счёт: <strong>{stats.score}</strong> очков.
					</p>
					<Button variant="primary" size="md" onClick={handleReset}>
						Играть снова
					</Button>
				</div>
			)}

			{showModal && (
				<Suspense fallback={<div className={styles.modalFallback}>Загрузка...</div>}>
					<NameModal
						score={stats.score}
						onSave={handleSaveName}
						onClose={() => setShowModal(false)}
					/>
				</Suspense>
			)}
		</Card>
	);
}
