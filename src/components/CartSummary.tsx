// src/components/CartSummary.tsx
import React from "react";
import styles from './CartSummary.module.css';
// Değişiklik: useProducts'tan doğru Catalog tipi import edildi
import { Catalog } from "../data/useProducts";

// Değişiklik: Buradaki yerel Catalog tipi kaldırıldı.
// type Catalog = { [k: string]: any[] };

type Cart = { [key: string]: string | null | undefined };

type Props = {
    catalog: Catalog | null;
    cart: Cart;
    onClear: () => void;
};

export const CartSummary: React.FC<Props> = ({ catalog, cart, onClear }) => {
    if (!catalog) return <div>Yükleniyor...</div>;

    const items = Object.entries(cart)
        .map(([key, id]) => {
            if (!id) return null;
            // Değişiklik: TypeScript'in 'key'i doğru tanıması için tip zorlaması (assertion) yapıldı
            const list = catalog[key as keyof Catalog] as any[];
            const found = list?.find((x: any) => x.id === id);
            return found ? { key, item: found } : null;
        })
        .filter(Boolean) as { key: string; item: any }[];

    const total = items.reduce((s, it) => s + (it.item?.fiyat_try ?? it.item?.fiyat ?? 0), 0);

    const formatPrice = (price: number) => new Intl.NumberFormat('tr-TR').format(price);

    return (
        <div className={styles.container}>
            <h3 className={styles.title}>Sepet Özeti</h3>
            <div className={styles.itemList}>
                {items.length === 0 && <div className={styles.emptyMessage}>Henüz parça seçilmedi.</div>}
                {items.map((it) => (
                    <div key={it.key} className={styles.item}>
                        <div>
                            <div className={styles.itemName}>{it.item.ad}</div>
                            <div className={styles.itemModel}>{it.item.marka ?? ""} {it.item.model ?? ""}</div>
                        </div>
                        <div className={styles.itemPrice}>₺ {formatPrice(it.item.fiyat_try ?? it.item.fiyat ?? 0)}</div>
                    </div>
                ))}
            </div>

            <div className={styles.summary}>
                <div className={styles.total}>
                    <div className={styles.totalLabel}>Toplam:</div>
                    <div className={styles.totalPrice}>₺ {formatPrice(total)}</div>
                </div>
            </div>

            <div className={styles.summaryActions}>
                <button onClick={() => {
                    navigator.clipboard?.writeText(JSON.stringify(cart, null, 2));
                    alert("Sepet JSON panoya kopyalandı.");
                }}>
                    Sepeti Kopyala
                </button>
                <button className="secondary" onClick={onClear}>
                    Sepeti Temizle
                </button>
            </div>
        </div>
    );
};