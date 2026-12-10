import { type HTMLAttributes } from 'react';
import styles from './Card.module.scss';

interface Props extends HTMLAttributes<HTMLDivElement> {
	padding?: 'none' | 'md' | 'lg';
}

export function Card({ padding = 'lg', className = '', children, ...props }: Props) {
	const classes = [styles.card, styles[`p-${padding}`], className].filter(Boolean).join(' ');
	return (
		<div className={classes} {...props}>
			{children}
		</div>
	);
}
