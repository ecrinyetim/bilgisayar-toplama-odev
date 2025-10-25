import { createContext, useState, useEffect, ReactNode } from "react";

interface Cart {
    anakart?: string;
    islemci?: string;
    ram?: string;
    // ... diğer parçalar
}

interface CartContextType {
    cart: Cart;
    setCart: (cart: Cart) => void;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
    const [cart, setCart] = useState<Cart>({});

    // LocalStorage yükleme/kaydetme
    useEffect(() => {
        const stored = localStorage.getItem("cart");
        if (stored) setCart(JSON.parse(stored));
    }, []);

    useEffect(() => {
        localStorage.setItem("cart", JSON.stringify(cart));
    }, [cart]);

    return (
        <CartContext.Provider value={{ cart, setCart }}>
            {children}
        </CartContext.Provider>
    );
};

// Eğer hâlâ TS1208 hatası alıyorsan:
export {};
