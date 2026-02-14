import { useStore } from "@nanostores/react";
import { $cart, initCart, toggleCartDrawer } from "../stores/cart";
import { useEffect } from "react";

export default function CartIcon() {
    const cart = useStore($cart);

    useEffect(() => {
        initCart();
    }, []);

    return (
        <button
            onClick={toggleCartDrawer}
            className="relative flex items-center justify-center w-10 h-10 text-stone hover:text-charcoal transition-colors duration-300"
            aria-label={`Cart${cart.totalQuantity > 0 ? ` (${cart.totalQuantity} items)` : ""}`}
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.12 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
                />
            </svg>
            {cart.totalQuantity > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-white text-[10px] font-semibold rounded-full flex items-center justify-center leading-none animate-pulse">
                    {cart.totalQuantity}
                </span>
            )}
        </button>
    );
}
