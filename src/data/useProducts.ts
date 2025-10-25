// src/data/useProducts.ts
import { useEffect, useState } from "react";

// Stok durumu için yeni tip
export interface Stock {
    durum: "in_stock" | "out_of_stock";
    adet: number;
}

// Ortak alanları içeren temel bir tip
interface BasePart {
    id: string;
    ad: string;
    marka: string;
    model: string;
    fiyat_try?: number;
    stok?: Stock; // Stok tipi güncellendi
}

export interface Anakart extends BasePart {
    soket: string;
    form_factor: string;
    yonga_seti?: string;
    bellek?: {
        tip?: string;
        yuva_sayisi?: number;
        hiz_mhz?: number[];
    };
    genisleme?: {
        pcie_x16?: number;
    };
    cpu_uyumluluk?: {
        vendor?: string;
        nesiller?: string[];
    };
}

export interface Islemci extends BasePart {
    vendor: string;
    soket: string;
    nesil?: string;
    cekirdek_sayisi?: number;
    tdp_w?: number;
}

export interface RAM extends BasePart {
    tip: string;
    hiz_mhz?: number;
    kapasite_gb?: number;
    modul_sayisi?: number;
}

export interface GPU extends BasePart {
    seri?: string;
    pcie_arayuz?: {
        gen?: number;
        hat_sayisi?: number;
    };
    guc?: {
        tgp_w?: number;
    };
    uyumluluk?: {
        pcie_gereksinimi?: {
            min_hat?: number;
        };
    };
}

export interface Depolama extends BasePart {
    tip?: string;
    kapasite_gb?: number;
    arayuz?: {
        tip?: string;
    };
}

export interface PSU extends BasePart {
    guc_w: number;
    sertifika?: string;
}

export interface Kasa extends BasePart {
    mobo_destek: string[];
}

export interface Cooler extends BasePart {
    max_tdp_w?: number;
    desteklenen_soketler?: string[];
}

export interface Monitor extends BasePart {
    cozunurluk?: string;
    yenileme_hizi_hz?: number;
}

export interface Peripheral extends BasePart {
    tip?: string;
    baglanti?: string;
}

/**
 * Tüm katalog türleri
 */
export interface Catalog {
    anakart: Anakart[];
    islemci: Islemci[];
    ram: RAM[];
    ekran_karti: GPU[];
    depolama: Depolama[];
    psu: PSU[];
    kasa: Kasa[];
    klavye: Peripheral[];
    fare: Peripheral[];
    islemci_sogutucu: Cooler[];
    monitor: Monitor[];
}

const FILES = [
    "anakart", "islemci", "ram", "ekran_karti", "depolama", "psu",
    "kasa", "klavye", "fare", "islemci_sogutucu", "monitor",
] as const;

export type CatalogKey = (typeof FILES)[number];

export function useProducts() {
    const [catalog, setCatalog] = useState<Catalog | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;
        async function loadAll() {
            try {
                const promises = FILES.map(async (name) => {
                    const res = await fetch(`/data/${name}.json`);
                    if (!res.ok) throw new Error(`${name}.json yüklenemedi (${res.status})`);
                    const json = await res.json();
                    return [name, Array.isArray(json) ? json : Object.values(json)] as const;
                });

                const entries = await Promise.all(promises);
                const result = Object.fromEntries(entries);

                if (mounted) {
                    // TypeScript hatasını gidermek için dönüşüm yapıldı
                    setCatalog(result as unknown as Catalog);
                }
            } catch (err: any) {
                console.error("Veri yükleme hatası:", err);
                if (mounted) {
                    setError(err.message ?? "Bilinmeyen hata");
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        loadAll();
        return () => {
            mounted = false;
        };
    }, []);

    return { catalog, loading, error };
}