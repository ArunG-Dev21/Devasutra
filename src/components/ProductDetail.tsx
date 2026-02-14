import { useState, useEffect, useRef } from "react";
import { addItem } from "../stores/cart";
import { toggleWishlist, $wishlist } from "../stores/wishlist";
import { useStore } from "@nanostores/react";
import type { ShopifyProduct, ShopifyImage } from "../lib/shopify";

interface ProductDetailProps {
    product: ShopifyProduct;
    onBack: () => void;
}

// ─── Accordion Item ──────────────────────────────────────────────────────────

function Accordion({ title, children, defaultOpen = false }: {
    title: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
}) {
    const [open, setOpen] = useState(defaultOpen);
    const contentRef = useRef<HTMLDivElement>(null);

    return (
        <div className="border-b border-gold-muted/10">
            <button
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between py-4 text-left group"
                aria-expanded={open}
            >
                <span className="text-sm font-medium text-charcoal tracking-wide">{title}</span>
                <svg
                    className={`w-4 h-4 text-stone transition-transform duration-300 ${open ? "rotate-180" : ""}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                </svg>
            </button>
            <div
                ref={contentRef}
                className="accordion-content"
                style={{
                    maxHeight: open ? `${contentRef.current?.scrollHeight || 500}px` : "0px",
                    opacity: open ? 1 : 0,
                }}
            >
                <div className="pb-4 text-sm text-stone leading-relaxed">{children}</div>
            </div>
        </div>
    );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function ProductDetail({ product, onBack }: ProductDetailProps) {
    const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
    const [mainImageIndex, setMainImageIndex] = useState(0);
    const [adding, setAdding] = useState(false);
    const [added, setAdded] = useState(false);
    const [showLightbox, setShowLightbox] = useState(false);
    const [copied, setCopied] = useState(false);

    const wishlist = useStore($wishlist);
    const isInWishlist = wishlist.includes(product.id);

    const variants = product.variants.edges.map((e) => e.node);
    const selectedVariant = variants[selectedVariantIndex];
    const images: ShopifyImage[] = product.images.edges.map((e) => e.node);
    const mainImage = images[mainImageIndex] || product.featuredImage;

    const formattedPrice = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: selectedVariant.price.currencyCode,
    }).format(parseFloat(selectedVariant.price.amount));

    // Estimated delivery: 5-7 business days from today
    const deliveryStart = new Date();
    deliveryStart.setDate(deliveryStart.getDate() + 5);
    const deliveryEnd = new Date();
    deliveryEnd.setDate(deliveryEnd.getDate() + 7);
    const deliveryText = `${deliveryStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${deliveryEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

    // Stock check
    const inStock = selectedVariant.availableForSale;

    // ─── Handlers ────────────────────────────────────────────────────────

    const handleAddToCart = async () => {
        if (!selectedVariant || adding) return;
        setAdding(true);
        const success = await addItem(selectedVariant.id);
        setAdding(false);
        if (success) {
            setAdded(true);
            setTimeout(() => setAdded(false), 2500);
        }
    };

    const handleBuyNow = async () => {
        if (!selectedVariant || adding) return;
        setAdding(true);
        const success = await addItem(selectedVariant.id);
        setAdding(false);
        if (success) {
            // Redirect to checkout
            const { goToCheckout } = await import("../stores/cart");
            goToCheckout();
        }
    };

    const handleShare = async (platform: string) => {
        const url = window.location.href;
        const text = `Check out ${product.title} — Devotion`;

        switch (platform) {
            case "copy":
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
                break;
            case "whatsapp":
                window.open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, "_blank");
                break;
            case "twitter":
                window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, "_blank");
                break;
            case "instagram":
                // Instagram doesn't support direct link sharing — copy instead
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
                break;
        }
    };

    // Zoom handling
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        e.currentTarget.style.setProperty("--zoom-x", `${x}%`);
        e.currentTarget.style.setProperty("--zoom-y", `${y}%`);
    };

    // Escape key for lightbox
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setShowLightbox(false);
        };
        if (showLightbox) {
            document.addEventListener("keydown", handleKey);
            return () => document.removeEventListener("keydown", handleKey);
        }
    }, [showLightbox]);

    return (
        <div className="h-full overflow-y-auto scrollbar-hide">
            {/* Back Button */}
            <button
                onClick={onBack}
                className="flex items-center gap-2 text-sm text-stone hover:text-charcoal transition-colors mb-4 group"
            >
                <svg className="w-4 h-4 transition-transform group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
                </svg>
                Back to Products
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* ─── LEFT: Image Gallery ──────────────────────── */}
                <div className="flex gap-3">
                    {/* Vertical Thumbnails */}
                    {images.length > 1 && (
                        <div className="flex flex-col gap-2 w-16 flex-shrink-0">
                            {images.map((img, i) => (
                                <button
                                    key={i}
                                    onClick={() => setMainImageIndex(i)}
                                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all duration-300 ${i === mainImageIndex
                                            ? "border-gold"
                                            : "border-transparent hover:border-gold-muted/40"
                                        }`}
                                    aria-label={`View image ${i + 1}`}
                                >
                                    <img
                                        src={img.url}
                                        alt={img.altText || `${product.title} thumbnail ${i + 1}`}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                    />
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Main Image with Zoom */}
                    <div className="flex-1 relative">
                        <div
                            className="aspect-square rounded-xl overflow-hidden bg-cream-dark img-zoom-container"
                            onMouseMove={handleMouseMove}
                            onClick={() => setShowLightbox(true)}
                        >
                            {mainImage && (
                                <img
                                    src={mainImage.url}
                                    alt={mainImage.altText || product.title}
                                    className="w-full h-full object-cover"
                                />
                            )}
                        </div>

                        {/* Fullscreen icon */}
                        <button
                            onClick={() => setShowLightbox(true)}
                            className="absolute bottom-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 text-charcoal hover:bg-white shadow-sm transition-all btn-press"
                            aria-label="View fullscreen"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* ─── RIGHT: Product Info ──────────────────────── */}
                <div className="flex flex-col">
                    {/* Title & Wishlist */}
                    <div className="flex items-start justify-between gap-4 mb-2">
                        <h2 className="text-2xl lg:text-3xl font-heading font-medium text-charcoal leading-tight">
                            {product.title}
                        </h2>
                        <button
                            onClick={() => toggleWishlist(product.id)}
                            className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-full border border-gold-muted/20 hover:border-gold transition-all btn-press"
                            aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
                        >
                            <svg
                                className={`w-5 h-5 transition-colors duration-300 ${isInWishlist ? "text-red-500 fill-red-500" : "text-stone"}`}
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                fill={isInWishlist ? "currentColor" : "none"}
                                strokeWidth={1.5}
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                            </svg>
                        </button>
                    </div>

                    {/* Price */}
                    <p className="text-2xl font-heading font-semibold text-gold mb-4">
                        {formattedPrice}
                    </p>

                    {/* Free shipping badge */}
                    <div className="flex items-center gap-2 mb-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-medium">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                            </svg>
                            Free Shipping
                        </span>
                        {inStock ? (
                            <span className="text-xs text-green-600 font-medium">✓ In Stock</span>
                        ) : (
                            <span className="text-xs text-red-500 font-medium">Out of Stock</span>
                        )}
                    </div>

                    {/* Estimated delivery */}
                    <p className="text-xs text-stone mb-5">
                        <span className="font-medium text-charcoal">Estimated delivery:</span> {deliveryText}
                    </p>

                    {/* Variant Selector */}
                    {variants.length > 1 && (
                        <div className="mb-5">
                            <label className="block text-xs font-medium tracking-wider uppercase text-stone mb-2">
                                Select Option
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {variants.map((v, i) => (
                                    <button
                                        key={v.id}
                                        onClick={() => setSelectedVariantIndex(i)}
                                        disabled={!v.availableForSale}
                                        className={`px-4 py-2 text-sm rounded-full border transition-all duration-300 btn-press ${i === selectedVariantIndex
                                                ? "border-gold bg-gold/10 text-charcoal font-medium"
                                                : "border-stone-light/30 text-stone hover:border-gold-muted"
                                            } ${!v.availableForSale ? "opacity-40 line-through cursor-not-allowed" : ""}`}
                                    >
                                        {v.title}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Add to Cart + Buy Now */}
                    <div className="flex gap-3 mb-4">
                        <button
                            onClick={handleAddToCart}
                            disabled={adding || !inStock}
                            className={`flex-1 py-3.5 text-sm font-medium tracking-wider uppercase rounded-xl transition-all duration-300 btn-press disabled:cursor-not-allowed ${added
                                    ? "bg-green-600 text-white"
                                    : "bg-charcoal text-white hover:bg-gold disabled:opacity-50"
                                }`}
                        >
                            {adding ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Adding…
                                </span>
                            ) : added ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                    Added!
                                </span>
                            ) : (
                                "Add to Cart"
                            )}
                        </button>
                        <button
                            onClick={handleBuyNow}
                            disabled={adding || !inStock}
                            className="px-6 py-3.5 text-sm font-medium tracking-wider uppercase rounded-xl border-2 border-gold text-gold hover:bg-gold hover:text-white transition-all duration-300 btn-press disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Buy Now
                        </button>
                    </div>

                    {/* Share */}
                    <div className="flex items-center gap-3 mb-6">
                        <span className="text-xs text-stone uppercase tracking-wider">Share</span>
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleShare("copy")}
                                className="w-8 h-8 flex items-center justify-center rounded-full border border-stone-light/30 text-stone hover:text-charcoal hover:border-charcoal/30 transition-all"
                                aria-label="Copy link"
                                title={copied ? "Copied!" : "Copy link"}
                            >
                                {copied ? (
                                    <svg className="w-3.5 h-3.5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                ) : (
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-1.135a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.34 8.052" />
                                    </svg>
                                )}
                            </button>
                            <button
                                onClick={() => handleShare("whatsapp")}
                                className="w-8 h-8 flex items-center justify-center rounded-full border border-stone-light/30 text-stone hover:text-green-600 hover:border-green-600/30 transition-all"
                                aria-label="Share on WhatsApp"
                            >
                                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
                                </svg>
                            </button>
                            <button
                                onClick={() => handleShare("twitter")}
                                className="w-8 h-8 flex items-center justify-center rounded-full border border-stone-light/30 text-stone hover:text-blue-500 hover:border-blue-500/30 transition-all"
                                aria-label="Share on Twitter"
                            >
                                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* ─── Accordion Sections ──────────────────────── */}
                    <div className="border-t border-gold-muted/10">
                        <Accordion title="Description" defaultOpen>
                            <div dangerouslySetInnerHTML={{ __html: product.descriptionHtml || product.description }} />
                        </Accordion>

                        <Accordion title="Materials & Craftsmanship">
                            <p>Each bracelet is handcrafted using authentic devotional materials sourced from trusted artisans. Materials may include natural wood, sacred beads, precious stones, and durable elastic threading.</p>
                        </Accordion>

                        <Accordion title="Care Instructions">
                            <ul className="list-disc list-inside space-y-1">
                                <li>Avoid prolonged exposure to water and moisture</li>
                                <li>Remove before bathing, swimming, or exercising</li>
                                <li>Store in a cool, dry place when not wearing</li>
                                <li>Clean gently with a soft, dry cloth</li>
                                <li>Avoid contact with perfumes and chemicals</li>
                            </ul>
                        </Accordion>

                        <Accordion title="Shipping & Delivery">
                            <ul className="list-disc list-inside space-y-1">
                                <li>Free standard shipping on all orders</li>
                                <li>Processing time: 1-2 business days</li>
                                <li>Standard delivery: 5-7 business days</li>
                                <li>Express shipping available at checkout</li>
                                <li>Tracking number provided via email</li>
                            </ul>
                        </Accordion>

                        <Accordion title="Returns & Exchanges">
                            <ul className="list-disc list-inside space-y-1">
                                <li>30-day hassle-free return policy</li>
                                <li>Items must be unworn and in original packaging</li>
                                <li>Free return shipping within the US</li>
                                <li>Exchanges available for different sizes</li>
                                <li>Refunds processed within 5-7 business days</li>
                            </ul>
                        </Accordion>

                        <Accordion title="FAQs">
                            <div className="space-y-3">
                                <div>
                                    <p className="font-medium text-charcoal text-xs">How do I choose the right size?</p>
                                    <p>Our bracelets come in adjustable sizes. Measure your wrist circumference and add 1cm for a comfortable fit.</p>
                                </div>
                                <div>
                                    <p className="font-medium text-charcoal text-xs">Are these bracelets blessed?</p>
                                    <p>Each piece undergoes traditional purification rituals by our artisan partners before being shipped to you.</p>
                                </div>
                                <div>
                                    <p className="font-medium text-charcoal text-xs">Can I gift-wrap my order?</p>
                                    <p>Yes! Select the gift-wrap option at checkout for a beautifully packaged presentation.</p>
                                </div>
                            </div>
                        </Accordion>
                    </div>

                    {/* ─── Trust Section ───────────────────────────── */}
                    <div className="mt-6 pt-6 border-t border-gold-muted/10">
                        <div className="grid grid-cols-3 gap-4">
                            <div className="text-center">
                                <div className="w-10 h-10 mx-auto rounded-full bg-cream-dark flex items-center justify-center mb-2">
                                    <svg className="w-5 h-5 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                                    </svg>
                                </div>
                                <p className="text-xs font-medium text-charcoal">Secure Payment</p>
                                <p className="text-[10px] text-stone mt-0.5">SSL Encrypted</p>
                            </div>
                            <div className="text-center">
                                <div className="w-10 h-10 mx-auto rounded-full bg-cream-dark flex items-center justify-center mb-2">
                                    <svg className="w-5 h-5 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
                                    </svg>
                                </div>
                                <p className="text-xs font-medium text-charcoal">30-Day Returns</p>
                                <p className="text-[10px] text-stone mt-0.5">Hassle-free</p>
                            </div>
                            <div className="text-center">
                                <div className="w-10 h-10 mx-auto rounded-full bg-cream-dark flex items-center justify-center mb-2">
                                    <svg className="w-5 h-5 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
                                    </svg>
                                </div>
                                <p className="text-xs font-medium text-charcoal">24/7 Support</p>
                                <p className="text-[10px] text-stone mt-0.5">Always here</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── Fullscreen Lightbox ─────────────────────────────── */}
            {showLightbox && mainImage && (
                <>
                    <div
                        className="fixed inset-0 bg-black/90 z-[90] flex items-center justify-center p-4"
                        onClick={() => setShowLightbox(false)}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Image lightbox"
                    >
                        <img
                            src={mainImage.url}
                            alt={mainImage.altText || product.title}
                            className="max-w-full max-h-full object-contain rounded-lg"
                            onClick={(e) => e.stopPropagation()}
                        />
                        <button
                            onClick={() => setShowLightbox(false)}
                            className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                            aria-label="Close lightbox"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Thumbnail navigation in lightbox */}
                        {images.length > 1 && (
                            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                                {images.map((img, i) => (
                                    <button
                                        key={i}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setMainImageIndex(i);
                                        }}
                                        className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${i === mainImageIndex ? "border-white" : "border-white/30 hover:border-white/60"
                                            }`}
                                    >
                                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
