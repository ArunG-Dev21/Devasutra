// ─── Cart Store (Nanostores) ─────────────────────────────────────────────────
// Persists cart ID in localStorage. Full cart data synced from Shopify.

import { atom } from "nanostores";
import {
    createCart,
    addToCart as shopifyAddToCart,
    updateCartLine as shopifyUpdateCartLine,
    removeCartLines as shopifyRemoveCartLines,
    getCart as shopifyGetCart,
    type Cart,
    type CartLine,
} from "../lib/shopify";

// ─── State ───────────────────────────────────────────────────────────────────

export interface CartState {
    cartId: string | null;
    checkoutUrl: string | null;
    totalQuantity: number;
    lines: CartLine[];
    subtotal: string;
    currency: string;
    loading: boolean;
    error: string | null;
}

const INITIAL: CartState = {
    cartId: null,
    checkoutUrl: null,
    totalQuantity: 0,
    lines: [],
    subtotal: "0.00",
    currency: "USD",
    loading: false,
    error: null,
};

// ─── Drawer state ────────────────────────────────────────────────────────────

export const $cartDrawerOpen = atom<boolean>(false);

export function openCartDrawer() {
    $cartDrawerOpen.set(true);
}

export function closeCartDrawer() {
    $cartDrawerOpen.set(false);
}

export function toggleCartDrawer() {
    $cartDrawerOpen.set(!$cartDrawerOpen.get());
}

// ─── Cart state ──────────────────────────────────────────────────────────────

const CART_KEY = "devotional-cart-id";

function getSavedCartId(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(CART_KEY);
}

function saveCartId(id: string) {
    if (typeof window !== "undefined") {
        localStorage.setItem(CART_KEY, id);
    }
}

function clearCartId() {
    if (typeof window !== "undefined") {
        localStorage.removeItem(CART_KEY);
    }
}

export const $cart = atom<CartState>({ ...INITIAL });

function applyCart(cart: Cart) {
    saveCartId(cart.id);
    $cart.set({
        cartId: cart.id,
        checkoutUrl: cart.checkoutUrl,
        totalQuantity: cart.totalQuantity,
        lines: cart.lines,
        subtotal: cart.cost.subtotalAmount.amount,
        currency: cart.cost.subtotalAmount.currencyCode,
        loading: false,
        error: null,
    });
}

// ─── Init ────────────────────────────────────────────────────────────────────

export async function initCart() {
    const cartId = getSavedCartId();
    if (!cartId) return;

    $cart.set({ ...$cart.get(), cartId });

    try {
        const cart = await shopifyGetCart(cartId);
        if (cart && cart.totalQuantity > 0) {
            applyCart(cart);
        } else {
            // Cart expired or empty
            clearCartId();
            $cart.set({ ...INITIAL });
        }
    } catch {
        // Can't reach Shopify — keep saved ID for now
    }
}

// ─── Actions ─────────────────────────────────────────────────────────────────

export async function addItem(variantId: string, quantity: number = 1): Promise<boolean> {
    const state = $cart.get();
    $cart.set({ ...state, loading: true, error: null });

    try {
        let cart: Cart;

        if (state.cartId) {
            try {
                cart = await shopifyAddToCart(state.cartId, variantId, quantity);
            } catch {
                // Cart may have expired — create fresh
                clearCartId();
                cart = await createCart(variantId, quantity);
            }
        } else {
            cart = await createCart(variantId, quantity);
        }

        applyCart(cart);
        openCartDrawer(); // Auto-open drawer on add
        return true;
    } catch (error: any) {
        console.error("Failed to add item:", error);
        $cart.set({ ...state, loading: false, error: error?.message || "Failed to add item" });
        return false;
    }
}

export async function updateItemQuantity(lineId: string, quantity: number): Promise<boolean> {
    const state = $cart.get();
    if (!state.cartId) return false;

    // Optimistic UI: update quantity locally first
    const optimisticLines = state.lines.map((l) =>
        l.id === lineId ? { ...l, quantity } : l
    );
    $cart.set({ ...state, lines: optimisticLines, error: null });

    try {
        if (quantity <= 0) {
            const cart = await shopifyRemoveCartLines(state.cartId, [lineId]);
            applyCart(cart);
        } else {
            const cart = await shopifyUpdateCartLine(state.cartId, lineId, quantity);
            applyCart(cart);
        }
        return true;
    } catch (error: any) {
        console.error("Failed to update quantity:", error);
        // Revert optimistic update
        $cart.set({ ...state, error: error?.message || "Failed to update" });
        return false;
    }
}

export async function removeItem(lineId: string): Promise<boolean> {
    const state = $cart.get();
    if (!state.cartId) return false;

    // Optimistic: remove from UI
    const optimisticLines = state.lines.filter((l) => l.id !== lineId);
    $cart.set({
        ...state,
        lines: optimisticLines,
        totalQuantity: optimisticLines.reduce((s, l) => s + l.quantity, 0),
        error: null,
    });

    try {
        const cart = await shopifyRemoveCartLines(state.cartId, [lineId]);
        applyCart(cart);
        return true;
    } catch (error: any) {
        console.error("Failed to remove item:", error);
        $cart.set({ ...state, error: error?.message || "Failed to remove" });
        return false;
    }
}

export function goToCheckout() {
    const state = $cart.get();
    if (state.checkoutUrl) {
        window.location.href = state.checkoutUrl;
    }
}
