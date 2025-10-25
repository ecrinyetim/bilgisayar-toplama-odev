// src/hooks/useCompatibility.ts
import { useCallback } from "react";

/**
 * Basit bir uyumluluk kütüphanesi.
 * Her fonksiyon tüm öğeleri alır ve seçili diğer parçalara göre filtre döndürür.
 * (Daha gelişmiş kurallar eklemek kolaydır.)
 */

export function useCompatibility() {
    const filterCPUs = useCallback((cpus: any[], anakart: any | null) => {
        if (!anakart) return cpus;
        return cpus.filter((cpu) => {
            // soket ve vendor/nesil kontrolü
            const socketMatch = cpu.soket === anakart.soket;
            // bazen cpu.vendor / anakart.cpu_uyumluluk.vendor
            const vendorMatch =
                !anakart.cpu_uyumluluk ||
                !anakart.cpu_uyumluluk.vendor ||
                cpu.vendor === anakart.cpu_uyumluluk.vendor;
            const nesilMatch =
                !anakart.cpu_uyumluluk ||
                !anakart.cpu_uyumluluk.nesiller ||
                anakart.cpu_uyumluluk.nesiller.includes(cpu.nesil);
            return socketMatch && vendorMatch && nesilMatch;
        });
    }, []);

    const filterRAM = useCallback((rams: any[], anakart: any | null) => {
        if (!anakart) return rams;
        return rams.filter((ram) => {
            if (!ram || !ram.tip) return true;
            const tipMatch = ram.tip === anakart.bellek?.tip;
            const speedOk =
                !ram.hiz_mhz ||
                !anakart.bellek?.hiz_mhz ||
                Math.max(...anakart.bellek.hiz_mhz) >= ram.hiz_mhz;
            const slotsOk =
                !anakart.bellek?.yuva_sayisi ||
                !ram.modul_sayisi ||
                anakart.bellek.yuva_sayisi >= ram.modul_sayisi;
            return tipMatch && speedOk && slotsOk;
        });
    }, []);

    const filterGPUs = useCallback((gpus: any[], anakart: any | null) => {
        if (!anakart) return gpus;
        return gpus.filter((gpu) => {
            // PCIe slot var mı ve hat sayısı/gen uyumu
            const slotExists = (anakart.genisleme?.pcie_x16 ?? 0) >= 1;
            // min hat kontrolü (bazı GPUlarda min_hat var)
            const minHat = gpu.uyumluluk?.pcie_gereksinimi?.min_hat ?? 0;
            const genOkay = true; // gen uyumluluk çoğu zaman geriye dönük; detaylı kontrol istenirse ekle
            return slotExists && (anakart.genisleme?.pcie_x16 ?? 0) >= 1 && genOkay && (gpu.pcie_arayuz?.hat_sayisi ?? 16) >= minHat;
        });
    }, []);

    const filterCases = useCallback((cases: any[], anakart: any | null) => {
        if (!anakart) return cases;
        return cases.filter((kasa) => {
            const supports = kasa.mobo_destek ?? [];
            return supports.includes(anakart.form_factor) || supports.includes(anakart.form_factor.toLowerCase());
        });
    }, []);

    const filterPSUs = useCallback((psus: any[], cpu: any | null, gpu: any | null) => {
        // Basit toplam TDP + güvenlik marjı
        let required = 0;
        if (cpu?.tdp_w) required += cpu.tdp_w;
        if (gpu?.guc?.tgp_w) required += gpu.guc.tgp_w;
        required += 150; // headroom
        return psus.filter((psu) => {
            return (psu.guc_w ?? 0) >= required;
        });
    }, []);

    const filterCoolers = useCallback((coolers: any[], cpu: any | null, anakart: any | null) => {
        if (!cpu) return coolers;
        return coolers.filter((c) => {
            const supports = c.desteklenen_soketler ?? [];
            const tdpOk = !c.max_tdp_w || c.max_tdp_w >= (cpu.tdp_w ?? 0);
            const socketOk = supports.length === 0 || supports.includes(cpu.soket) || (anakart && supports.includes(anakart.soket));
            return tdpOk && socketOk;
        });
    }, []);

    return {
        filterCPUs,
        filterRAM,
        filterGPUs,
        filterCases,
        filterPSUs,
        filterCoolers,
    };
}
