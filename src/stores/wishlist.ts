// ─── Wishlist Store (Nanostores) ──────────────────────────────────────────────
// Persists wishlisted product IDs in localStorage.

import { atom } from "nanostores";

const WISHLIST_KEY = "devotion-wishlist";

function loadWishlist(): string[] {
    if (typeof window === "undefined") return [];
    try {
        const saved = localStorage.getItem(WISHLIST_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch {
        return [];
    }
}

function saveWishlist(ids: string[]) {
    if (typeof window !== "undefined") {
        localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
    }
}

export const $wishlist = atom<string[]>(loadWishlist());

export function toggleWishlist(productId: string) {
    const current = $wishlist.get();
    const updated = current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId];
    $wishlist.set(updated);
    saveWishlist(updated);
}

export function isWishlisted(productId: string): boolean {
    return $wishlist.get().includes(productId);
}

export function getWishlist(): string[] {
    return $wishlist.get();
}
