// src/App.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Catalog, useProducts, CatalogKey } from "./data/useProducts";
import { PartPicker } from "./components/PartPicker";
import { CartSummary } from "./components/CartSummary";
import { ProgressSidebar } from "./components/ProgressSidebar";
import { useCompatibility } from "./hooks/useCompatibility";
import styles from './App.module.css';

type CartState = {
    anakart?: string | null;
    islemci?: string | null;
    ram?: string | null;
    ekran_karti?: string | null;
    depolama?: string | null;
    psu?: string | null;
    kasa?: string | null;
    islemci_sogutucu?: string | null;
    klavye?: string | null;
    fare?: string | null;
    monitor?: string | null;
};

type CartContextType = {
    cart: CartState;
    setPart: (key: keyof CartState, id: string | null) => void;
    clear: () => void;
};

const initialCart: CartState = {};
const CartContext = createContext<CartContextType | null>(null);

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCart must be used inside CartProvider");
    return ctx;
}

const PART_ORDER: (keyof CartState)[] = [
    'anakart', 'islemci', 'islemci_sogutucu', 'ram', 'ekran_karti',
    'depolama', 'kasa', 'psu', 'monitor', 'klavye', 'fare'
];

const PART_NAMES: { [key: string]: string } = {
    anakart: "Anakart", islemci: "İşlemci", islemci_sogutucu: "İşlemci Soğutucu",
    ram: "Bellek (RAM)", ekran_karti: "Ekran Kartı", depolama: "Depolama",
    kasa: "Kasa", psu: "Güç Kaynağı (PSU)", monitor: "Monitör",
    klavye: "Klavye", fare: "Fare",
};

const PART_EMOJIS: { [key: string]: string } = {
    anakart: "🎛️", islemci: "⚙️", islemci_sogutucu: "❄️",
    ram: "💾", ekran_karti: "🎮", depolama: "💽",
    kasa: "🖥️", psu: "💡", monitor: "💻",
    klavye: "⌨️", fare: "🖱️",
};

export const App: React.FC = () => {
    const { catalog: initialCatalog, loading, error } = useProducts();
    const [localCatalog, setLocalCatalog] = useState<Catalog | null>(null);
    const [cart, setCart] = useState<CartState>(() => {
        try {
            const raw = localStorage.getItem("pc_builder_cart_v1");
            return raw ? JSON.parse(raw) : initialCart;
        } catch { return initialCart; }
    });

    useEffect(() => {
        if (initialCatalog) {
            const catalogCopy = JSON.parse(JSON.stringify(initialCatalog));
            Object.entries(cart).forEach(([key, id]) => {
                if (id) {
                    const item = (catalogCopy[key as keyof CartState] as any[])?.find(p => p.id === id);
                    if (item && item.stok && typeof item.stok.adet === 'number') {
                        item.stok.adet--;
                    }
                }
            });
            setLocalCatalog(catalogCopy);
        }
    }, [initialCatalog]);

    useEffect(() => {
        localStorage.setItem("pc_builder_cart_v1", JSON.stringify(cart));
    }, [cart]);

    const scrollToNext = (currentKey: keyof CartState) => {
        const currentIndex = PART_ORDER.indexOf(currentKey);
        if (currentIndex > -1 && currentIndex < PART_ORDER.length - 1) {
            const nextKey = PART_ORDER[currentIndex + 1];
            setTimeout(() => {
                const nextElement = document.getElementById(`part-picker-${nextKey}`);
                nextElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 50);
        }
    };

    const setPart = (key: keyof CartState, newId: string | null) => {
        const oldId = cart[key];
        if (oldId === newId) return;

        const updatedCatalog = localCatalog ? JSON.parse(JSON.stringify(localCatalog)) : null;

        setCart((prevCart) => {
            const newCart = { ...prevCart, [key]: newId };
            if (newId === null) {
                const clearedPartIndex = PART_ORDER.indexOf(key);
                if (clearedPartIndex > -1) {
                    for (let i = clearedPartIndex + 1; i < PART_ORDER.length; i++) {
                        const subsequentKey = PART_ORDER[i];
                        const subsequentId = newCart[subsequentKey];
                        if (subsequentId && updatedCatalog) {
                            const items = (updatedCatalog as any)[subsequentKey] as any[];
                            const itemToRestore = items.find(it => it.id === subsequentId);
                            if (itemToRestore?.stok && typeof itemToRestore.stok.adet === 'number') {
                                itemToRestore.stok.adet++;
                            }
                        }
                        newCart[subsequentKey] = null;
                    }
                }
            }
            return newCart;
        });

        if (updatedCatalog) {
            const items = (updatedCatalog as any)[key] as any[];
            if (oldId) {
                const oldItem = items.find(i => i.id === oldId);
                if (oldItem?.stok && typeof oldItem.stok.adet === 'number') oldItem.stok.adet++;
            }
            if (newId) {
                const newItem = items.find(i => i.id === newId);
                if (newItem?.stok && typeof newItem.stok.adet === 'number') newItem.stok.adet--;
            }
            setLocalCatalog(updatedCatalog);
        }

        if (newId) {
            scrollToNext(key);
        }
    };

    const clearLocalAndState = () => {
        localStorage.removeItem("pc_builder_cart_v1");
        setCart(initialCart);
        setLocalCatalog(initialCatalog ? JSON.parse(JSON.stringify(initialCatalog)) : null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const ctxValue = useMemo(() => ({ cart, setPart, clear: clearLocalAndState }), [cart, localCatalog]);
    const compat = useCompatibility();

    if (loading || !localCatalog) return <div style={{ padding: 20 }}>Veriler yükleniyor...</div>;
    if (error) return <div style={{ padding: 20, color: "red" }}>Hata: {error}</div>;

    const find = (key: string, id?: string | null) => {
        if (!id) return null;
        return (localCatalog as any)[key]?.find((x: any) => x.id === id) ?? null;
    };

    const selectedAnakart = find("anakart", cart.anakart);
    const selectedCPU = find("islemci", cart.islemci);
    const selectedGPU = find("ekran_karti", cart.ekran_karti);

    const cpuList = compat.filterCPUs(localCatalog.islemci, selectedAnakart);
    const ramList = compat.filterRAM(localCatalog.ram, selectedAnakart);
    const gpuList = compat.filterGPUs(localCatalog.ekran_karti, selectedAnakart);
    const kasaList = compat.filterCases(localCatalog.kasa, selectedAnakart);
    const psuList = compat.filterPSUs(localCatalog.psu, selectedCPU, selectedGPU);
    const coolerList = compat.filterCoolers(localCatalog.islemci_sogutucu, selectedCPU, selectedAnakart);

    const partData: Record<CatalogKey, { title: string; items: any[] }> = {
        anakart: { title: "Anakart", items: localCatalog.anakart },
        islemci: { title: "İşlemci", items: cpuList },
        islemci_sogutucu: { title: "İşlemci Soğutucusu", items: coolerList },
        ram: { title: "Bellek (RAM)", items: ramList },
        ekran_karti: { title: "Ekran Kartı", items: gpuList },
        depolama: { title: "Depolama", items: localCatalog.depolama },
        kasa: { title: "Kasa", items: kasaList },
        psu: { title: "Güç Kaynağı (PSU)", items: psuList },
        monitor: { title: "Monitör", items: localCatalog.monitor },
        klavye: { title: "Klavye", items: localCatalog.klavye },
        fare: { title: "Fare", items: localCatalog.fare },
    };

    return (
        <div className={styles.pageContainer}>
            <header className={styles.pageHeader}>
                <h1 className={styles.pageTitle}>Bilgisayar Toplama</h1>
            </header>

            <CartContext.Provider value={ctxValue}>
                <main className={styles.appContainer}>
                    <div className={styles.sidebarContainer}>
                        <ProgressSidebar
                            partOrder={PART_ORDER}
                            partNames={PART_NAMES}
                            partEmojis={PART_EMOJIS}
                            cart={cart}
                        />
                    </div>

                    <div className={styles.partsContainer}>
                        {PART_ORDER.map((partKey, index) => {
                            const { title, items } = partData[partKey as CatalogKey];
                            const isDisabled = index > 0 && !cart[PART_ORDER[index - 1]];

                            return (
                                <PartPicker
                                    key={partKey}
                                    id={`part-picker-${partKey}`}
                                    title={title}
                                    items={isDisabled ? [] : items}
                                    selectedId={cart[partKey]}
                                    onSelect={(id) => setPart(partKey, id)}
                                    disabled={isDisabled}
                                />
                            );
                        })}
                    </div>

                    <div className={styles.summaryContainer}>
                        <CartSummary catalog={localCatalog} cart={cart} onClear={clearLocalAndState} />
                    </div>
                </main>
            </CartContext.Provider>
        </div>
    );
};

export default App;