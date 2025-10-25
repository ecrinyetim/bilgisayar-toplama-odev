// src/components/PartPicker.tsx
import React, { useMemo, useState } from "react";
import styles from './PartPicker.module.css';
import { Stock } from "../data/useProducts";

type PartPickerProps = {
    title: string;
    items: any[];
    selectedId?: string | null;
    onSelect: (id: string | null) => void;
    id: string;
    disabled?: boolean;
    searchFields?: string[];
    showPrice?: boolean;
};

export const PartPicker: React.FC<PartPickerProps> = ({
                                                          title,
                                                          items,
                                                          selectedId,
                                                          onSelect,
                                                          id,
                                                          disabled = false,
                                                          searchFields = ["marka", "model", "ad"],
                                                          showPrice = true,
                                                      }) => {
    const [q, setQ] = useState("");
    const [min, setMin] = useState<number | "">("");
    const [max, setMax] = useState<number | "">("");

    const filtered = useMemo(() => {
        const lower = q.trim().toLowerCase();
        return items.filter((it) => {
            const matchesSearch = !lower || searchFields.some((f) => String(it[f] ?? "").toLowerCase().includes(lower));
            if (!matchesSearch) return false;
            const price = it.fiyat_try ?? it.fiyat ?? null;
            if (min !== "" && price !== null && price < (min as number)) return false;
            if (max !== "" && price !== null && price > (max as number)) return false;
            return true;
        });
    }, [items, q, min, max, searchFields]);

    const getStockText = (stock: Stock | undefined) => {
        const adet = stock?.adet ?? 0;
        if (adet > 10) return "Stokta Var";
        if (adet > 0) return `Son ${adet} ürün!`;
        return "Stok Tükendi";
    };

    return (
        <div className={styles.container} id={id}>
            {disabled && (
                <div className={styles.disabledOverlay}>
                    <span>Önceki adımı tamamlayın</span>
                </div>
            )}
            <div className={disabled ? styles.disabledContent : ''}>
                <h3 className={styles.title}>{title} <span>({items.length})</span></h3>
                <div className={styles.filters}>
                    <input placeholder="Ara..." value={q} onChange={(e) => setQ(e.target.value)} />
                    <input
                        type="number"
                        placeholder="min ₺"
                        className={styles.priceInput}
                        value={min}
                        onChange={(e) => setMin(e.target.value === "" ? "" : Number(e.target.value))}
                    />
                    <input
                        type="number"
                        placeholder="max ₺"
                        className={styles.priceInput}
                        value={max}
                        onChange={(e) => setMax(e.target.value === "" ? "" : Number(e.target.value))}
                    />
                </div>

                <div className={styles.grid}>
                    {filtered.map((it) => {
                        const price = it.fiyat_try ?? it.fiyat ?? "—";
                        const isSelected = it.id === selectedId;
                        const stockAdet = it.stok?.adet ?? 0;
                        const isOutOfStock = stockAdet <= 0;

                        let cardStyle = styles.card;
                        if (isSelected) cardStyle = styles.cardSelected;
                        else if (isOutOfStock) cardStyle = styles.cardOutOfStock;

                        let stockStyle = styles.cardStock;
                        if (stockAdet > 0 && stockAdet <= 10) stockStyle += ` ${styles.low}`;

                        return (
                            <div key={it.id} className={cardStyle}>
                                <div className={styles.cardName}>{it.ad ?? `${it.marka ?? ""} ${it.model ?? ""}`}</div>
                                <div className={styles.cardModel}>{it.marka ?? ""} {it.model ?? ""}</div>
                                <div className={styles.cardDetails}>
                                    {showPrice && <div className={styles.cardPrice}>₺ {price}</div>}
                                    <div className={stockStyle}>{getStockText(it.stok)}</div>
                                </div>
                                <div className={styles.cardActions}>
                                    <button onClick={() => onSelect(isSelected ? null : it.id)} disabled={isOutOfStock && !isSelected}>
                                        {isSelected ? "Kaldır" : (isOutOfStock ? "Tükendi" : "Seç")}
                                    </button>
                                    <button className="secondary" onClick={() => alert(JSON.stringify(it, null, 2))}>Detay</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};