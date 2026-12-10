import {useLeaderboard} from './hooks/useLeaderboard';
import {Game} from './components/Game/Game';
import {Leaderboard} from './components/Leaderboard/Leaderboard';
import styles from './App.module.scss';

export default function App() {
	const {entries, canEnterTop10, addEntry, resetLeaderboard} = useLeaderboard();

	return (
		<div className={styles.app}>
			<h1 className={styles.heading}>Камень, ножницы, бумага</h1>
			<div className={styles.grid}>
				<Game canEnterTop10={canEnterTop10} onSaveScore={addEntry} />
				<Leaderboard entries={entries} onReset={resetLeaderboard} />
			</div>
		</div>
	);
}
