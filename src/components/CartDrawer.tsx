import { useState, useEffect } from "react";
import { useStore } from "@nanostores/react";
import {
    $cart,
    $cartDrawerOpen,
    closeCartDrawer,
    updateItemQuantity,
    removeItem,
    goToCheckout,
} from "../stores/cart";
import { getProducts, type ShopifyProduct } from "../lib/shopify";
import { addItem } from "../stores/cart";

const FREE_SHIPPING_THRESHOLD = 75; // USD

export default function CartDrawer() {
    const cart = useStore($cart);
    const isOpen = useStore($cartDrawerOpen);
    const [recommendations, setRecommendations] = useState<ShopifyProduct[]>([]);
    const [loadingRecs, setLoadingRecs] = useState(false);
    const [discountCode, setDiscountCode] = useState("");

    // Close on Escape
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeCartDrawer();
        };
        if (isOpen) {
            document.addEventListener("keydown", handleKey);
            document.body.style.overflow = "hidden";
        }
        return () => {
            document.removeEventListener("keydown", handleKey);
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    // Fetch recommendations when cart opens
    useEffect(() => {
        if (isOpen && cart.lines.length > 0 && recommendations.length === 0) {
            loadRecommendations();
        }
    }, [isOpen, cart.lines.length]);

    const loadRecommendations = async () => {
        setLoadingRecs(true);
        try {
            const data = await getProducts(4);
            // Filter out products already in cart
            const cartHandles = cart.lines.map((l) => l.merchandise.product.handle);
            const filtered = data.products.filter((p) => !cartHandles.includes(p.handle));
            setRecommendations(filtered.slice(0, 4));
        } catch (e) {
            console.error("Failed to load recommendations:", e);
        }
        setLoadingRecs(false);
    };

    const subtotalNum = parseFloat(cart.subtotal || "0");
    const shippingProgress = Math.min((subtotalNum / FREE_SHIPPING_THRESHOLD) * 100, 100);
    const remainingForFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - subtotalNum, 0);

    const formattedSubtotal = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: cart.currency || "USD",
    }).format(subtotalNum);

    // Estimated delivery
    const deliveryStart = new Date();
    deliveryStart.setDate(deliveryStart.getDate() + 5);
    const deliveryEnd = new Date();
    deliveryEnd.setDate(deliveryEnd.getDate() + 7);
    const deliveryText = `${deliveryStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${deliveryEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

    return (
        <>
            {/* Overlay */}
            <div
                className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                onClick={closeCartDrawer}
                aria-hidden="true"
            />

            {/* Drawer */}
            <div
                className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-white shadow-2xl z-[65] transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col ${isOpen ? "translate-x-0" : "translate-x-full"
                    }`}
                role="dialog"
                aria-modal="true"
                aria-label="Shopping cart"
            >
                {/* Header */}
                <div className="flex-shrink-0 px-6 py-5 border-b border-gold-muted/10">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-heading font-medium text-charcoal">
                            Your Cart
                            {cart.totalQuantity > 0 && (
                                <span className="text-sm text-stone font-body ml-2">
                                    ({cart.totalQuantity} {cart.totalQuantity === 1 ? "item" : "items"})
                                </span>
                            )}
                        </h2>
                        <button
                            onClick={closeCartDrawer}
                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-cream-dark text-stone hover:text-charcoal transition-colors"
                            aria-label="Close cart"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    {/* Free Shipping Progress Bar */}
                    {cart.lines.length > 0 && (
                        <div className="mt-4">
                            <div className="flex justify-between items-center text-xs mb-1.5">
                                {remainingForFreeShipping > 0 ? (
                                    <p className="text-stone">
                                        Add <span className="font-medium text-charcoal">${remainingForFreeShipping.toFixed(2)}</span> for free shipping
                                    </p>
                                ) : (
                                    <p className="text-green-600 font-medium flex items-center gap-1">
                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                        Free shipping unlocked!
                                    </p>
                                )}
                                <span className="text-stone">${FREE_SHIPPING_THRESHOLD}</span>
                            </div>
                            <div className="progress-bar">
                                <div
                                    className="progress-bar-fill"
                                    style={{ width: `${shippingProgress}%` }}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Cart Content (Scrollable) */}
                <div className="flex-1 overflow-y-auto scrollbar-hide">
                    {cart.lines.length === 0 ? (
                        // Empty State
                        <div className="flex flex-col items-center justify-center h-full px-6 text-center">
                            <div className="w-20 h-20 rounded-full bg-cream-dark flex items-center justify-center mb-4">
                                <svg className="w-8 h-8 text-stone-light" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-heading font-medium text-charcoal mb-1">Your cart is empty</h3>
                            <p className="text-sm text-stone mb-6">Discover our handcrafted devotional collection</p>
                            <button
                                onClick={closeCartDrawer}
                                className="px-8 py-3 text-sm font-medium tracking-wider uppercase bg-charcoal text-white rounded-full hover:bg-gold transition-colors duration-300 btn-press"
                            >
                                Start Shopping
                            </button>
                        </div>
                    ) : (
                        <div className="px-6 py-4 space-y-4">
                            {/* Cart Items */}
                            {cart.lines.map((line) => {
                                const product = line.merchandise.product;
                                const price = parseFloat(line.merchandise.price.amount);
                                const lineTotal = price * line.quantity;
                                const formattedLineTotal = new Intl.NumberFormat("en-US", {
                                    style: "currency",
                                    currency: line.merchandise.price.currencyCode,
                                }).format(lineTotal);

                                return (
                                    <div key={line.id} className="flex gap-4 py-3 border-b border-gold-muted/8 last:border-0">
                                        {/* Image */}
                                        <div className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-cream-dark">
                                            {product.featuredImage && (
                                                <img
                                                    src={product.featuredImage.url}
                                                    alt={product.featuredImage.altText || product.title}
                                                    className="w-full h-full object-cover"
                                                    loading="lazy"
                                                />
                                            )}
                                        </div>

                                        {/* Details */}
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-sm font-medium text-charcoal truncate">{product.title}</h4>
                                            {line.merchandise.title !== "Default Title" && (
                                                <p className="text-xs text-stone mt-0.5">{line.merchandise.title}</p>
                                            )}
                                            <p className="text-sm font-heading font-semibold text-charcoal mt-1">{formattedLineTotal}</p>

                                            {/* Quantity Controls */}
                                            <div className="flex items-center gap-3 mt-2">
                                                <div className="flex items-center border border-stone-light/30 rounded-full">
                                                    <button
                                                        onClick={() => updateItemQuantity(line.id, line.quantity - 1)}
                                                        className="w-7 h-7 flex items-center justify-center text-stone hover:text-charcoal transition-colors"
                                                        aria-label="Decrease quantity"
                                                    >
                                                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
                                                        </svg>
                                                    </button>
                                                    <span className="w-6 text-center text-xs font-medium">{line.quantity}</span>
                                                    <button
                                                        onClick={() => updateItemQuantity(line.id, line.quantity + 1)}
                                                        className="w-7 h-7 flex items-center justify-center text-stone hover:text-charcoal transition-colors"
                                                        aria-label="Increase quantity"
                                                    >
                                                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                                                        </svg>
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => removeItem(line.id)}
                                                    className="text-xs text-stone hover:text-red-500 transition-colors"
                                                    aria-label={`Remove ${product.title}`}
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Estimated Delivery */}
                            <div className="flex items-center gap-2 py-3 px-3 bg-cream/50 rounded-lg">
                                <svg className="w-4 h-4 text-gold flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                                </svg>
                                <p className="text-xs text-stone">
                                    Estimated delivery: <span className="font-medium text-charcoal">{deliveryText}</span>
                                </p>
                            </div>

                            {/* Frequently Bought Together */}
                            {recommendations.length > 0 && (
                                <div className="pt-4">
                                    <h4 className="text-sm font-medium text-charcoal mb-3">Frequently Bought Together</h4>
                                    <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                                        {recommendations.map((rec) => {
                                            const recPrice = new Intl.NumberFormat("en-US", {
                                                style: "currency",
                                                currency: rec.priceRange.minVariantPrice.currencyCode,
                                            }).format(parseFloat(rec.priceRange.minVariantPrice.amount));
                                            const recVariantId = rec.variants.edges[0]?.node.id;

                                            return (
                                                <div key={rec.id} className="flex-shrink-0 w-28">
                                                    <div className="aspect-square rounded-lg overflow-hidden bg-cream-dark mb-2">
                                                        {rec.featuredImage && (
                                                            <img
                                                                src={rec.featuredImage.url}
                                                                alt={rec.featuredImage.altText || rec.title}
                                                                className="w-full h-full object-cover"
                                                                loading="lazy"
                                                            />
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-charcoal font-medium truncate">{rec.title}</p>
                                                    <p className="text-xs text-stone">{recPrice}</p>
                                                    {recVariantId && (
                                                        <button
                                                            onClick={() => addItem(recVariantId)}
                                                            className="mt-1.5 w-full py-1.5 text-[10px] font-medium tracking-wider uppercase bg-cream-dark text-charcoal rounded-md hover:bg-charcoal hover:text-white transition-colors btn-press"
                                                        >
                                                            + Add
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Sticky Footer */}
                {cart.lines.length > 0 && (
                    <div className="flex-shrink-0 border-t border-gold-muted/10 bg-white px-6 py-5">
                        {/* Discount Code */}
                        <div className="flex gap-2 mb-4">
                            <input
                                type="text"
                                placeholder="Discount code"
                                value={discountCode}
                                onChange={(e) => setDiscountCode(e.target.value)}
                                className="flex-1 px-3 py-2 text-xs border border-stone-light/30 rounded-lg focus:outline-none focus:border-gold transition-colors bg-transparent"
                                aria-label="Discount code"
                            />
                            <button className="px-4 py-2 text-xs font-medium tracking-wider uppercase border border-charcoal/20 text-charcoal rounded-lg hover:bg-charcoal hover:text-white transition-all btn-press">
                                Apply
                            </button>
                        </div>

                        {/* Subtotal */}
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-sm text-stone">Subtotal</span>
                            <span className="text-lg font-heading font-semibold text-charcoal">{formattedSubtotal}</span>
                        </div>

                        {/* Security text */}
                        <p className="text-[10px] text-stone text-center mb-3">
                            🔒 Secure checkout powered by Shopify. Taxes and shipping calculated at checkout.
                        </p>

                        {/* Express Checkout */}
                        <div className="flex gap-2 mb-3">
                            <button
                                onClick={goToCheckout}
                                className="flex-1 py-2 text-xs font-medium bg-[#5A31F4] text-white rounded-lg flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity btn-press"
                                aria-label="Shop Pay"
                            >
                                <span className="font-bold">Shop</span>Pay
                            </button>
                            <button
                                onClick={goToCheckout}
                                className="flex-1 py-2 text-xs font-medium bg-black text-white rounded-lg flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity btn-press"
                                aria-label="Apple Pay"
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                                </svg>
                                Pay
                            </button>
                            <button
                                onClick={goToCheckout}
                                className="flex-1 py-2 text-xs font-medium bg-[#4285F4] text-white rounded-lg flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity btn-press"
                                aria-label="Google Pay"
                            >
                                <span className="font-medium">G</span>Pay
                            </button>
                        </div>

                        {/* Checkout Button */}
                        <button
                            onClick={goToCheckout}
                            className="w-full py-3.5 text-sm font-medium tracking-wider uppercase bg-charcoal text-white rounded-xl hover:bg-gold transition-colors duration-300 btn-press"
                        >
                            Proceed to Checkout
                        </button>

                        {/* Payment Icons */}
                        <div className="flex items-center justify-center gap-3 mt-3">
                            {["Visa", "Mastercard", "Amex", "PayPal"].map((method) => (
                                <span key={method} className="text-[9px] text-stone-light font-medium tracking-wider uppercase px-2 py-1 border border-stone-light/20 rounded">
                                    {method}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Error Toast */}
                {cart.error && (
                    <div className="absolute bottom-24 left-6 right-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm fade-in">
                        {cart.error}
                    </div>
                )}
            </div>
        </>
    );
}
