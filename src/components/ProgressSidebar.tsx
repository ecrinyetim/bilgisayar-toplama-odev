// src/components/ProgressSidebar.tsx
import React from 'react';
import styles from './ProgressSidebar.module.css';

const TickIcon = () => (
    <svg className={`${styles.icon} ${styles.iconTick}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
);

const CrossIcon = () => (
    <svg className={`${styles.icon} ${styles.iconCross}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
);

type Props = {
    partOrder: string[];
    partNames: { [key: string]: string };
    partEmojis: { [key: string]: string };
    cart: { [key: string]: string | null | undefined };
};

export const ProgressSidebar: React.FC<Props> = ({ partOrder, partNames, partEmojis, cart }) => {
    return (
        <div className={styles.container}>
            <h3 className={styles.title}>Bileşenler</h3>
            <nav>
                <ul className={styles.navList}>
                    {partOrder.map((key, index) => {
                        const isSelected = !!cart[key];
                        const isDisabled = index > 0 && !cart[partOrder[index - 1]];

                        return (
                            <li key={key} className={`${styles.navItem} ${isDisabled ? styles.disabled : ''}`}>
                                {isSelected ? <TickIcon /> : <CrossIcon />}
                                <a href={`#part-picker-${key}`} className={styles.navLink}>
                                    <span className={styles.emoji}>{partEmojis[key]}</span>
                                    {partNames[key]}
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </nav>
        </div>
    );
};