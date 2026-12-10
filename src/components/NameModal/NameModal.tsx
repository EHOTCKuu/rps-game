import { useState, type FormEvent } from 'react';
import { Modal } from '../Modal/Modal';
import { Card } from '../Card/Card';
import { Button } from '../Button/Button';
import styles from './NameModal.module.scss';

interface Props {
	score: number;
	onSave: (name: string) => void;
	onClose: () => void;
}

export function NameModal({ score, onSave, onClose }: Props) {
	const [name, setName] = useState('');

	const handleSubmit = (e: FormEvent) => {
		e.preventDefault();
		onSave(name.trim() || 'Игрок');
	};

	return (
		<Modal isOpen={true} onClose={onClose}>
			<Card padding="lg">
				<h2 className={styles.title}>Отличный результат!</h2>
				<p className={styles.subtitle}>
					Вы набрали <strong>{score}</strong> очков и попали в Топ-10.
				</p>
				<form onSubmit={handleSubmit}>
					<input
						className={styles.input}
						type="text"
						placeholder="Введите ваше имя"
						value={name}
						maxLength={20}
						autoFocus
						onChange={(e) => setName(e.target.value)}
					/>
					<Button type="submit" variant="primary" size="lg">
						Сохранить в таблицу
					</Button>
				</form>
			</Card>
		</Modal>
	);
}
