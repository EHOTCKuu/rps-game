import { useState, useMemo } from 'react';
import type { LeaderboardEntry } from '../../types';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import styles from './Leaderboard.module.scss';

interface Props {
	entries: LeaderboardEntry[];
	onReset: () => void;
}

export function Leaderboard({ entries, onReset }: Props) {
	const [isOpen, setIsOpen] = useState(false);

	const listContent = useMemo(() => {
		return entries.map((entry, idx) => (
			<li
				key={entry.id}
				className={`${styles.row} ${entry.isPlayer ? styles.playerRow : ''}`}
			>
				<span className={styles.rank}>{idx + 1}</span>
				<span className={styles.name}>
					{entry.name}
					{entry.isPlayer && <span className={styles.badge}>вы</span>}
				</span>
				<span className={styles.score}>{entry.score}</span>
			</li>
		));
	}, [entries]);

	return (
		<Card padding="lg" className={styles.card}>
			<div className={styles.header}>
				<div className={styles.titleWrapper} onClick={() => setIsOpen((v) => !v)}>
					<h2 className={styles.title}>Топ-10</h2>
					<span className={styles.arrow}>{isOpen ? '▲' : '▼'}</span>
				</div>
				<Button variant="secondary" size="sm" onClick={onReset}>
					Сбросить
				</Button>
			</div>
			<ol className={`${styles.list} ${isOpen ? styles.listOpen : ''}`}>{listContent}</ol>
		</Card>
	);
}
