import { type ButtonHTMLAttributes } from 'react';
import styles from './Button.module.scss';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: 'primary' | 'secondary' | 'ghost' | 'move';
	size?: 'sm' | 'md' | 'lg';
}

export function Button({
	variant = 'primary',
	size = 'md',
	className = '',
	children,
	...props
}: Props) {
	const classes = [styles.button, styles[variant], styles[size], className]
		.filter(Boolean)
		.join(' ');

	return (
		<button className={classes} {...props}>
			{children}
		</button>
	);
}
