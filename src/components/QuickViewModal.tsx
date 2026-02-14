import { useState } from "react";
import { addItem } from "../stores/cart";
import type { ShopifyProduct } from "../lib/shopify";

interface QuickViewModalProps {
    product: ShopifyProduct;
    onClose: () => void;
}

export default function QuickViewModal({ product, onClose }: QuickViewModalProps) {
    const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
    const [adding, setAdding] = useState(false);
    const [added, setAdded] = useState(false);

    const variants = product.variants.edges.map((e) => e.node);
    const selectedVariant = variants[selectedVariantIndex];
    const images = product.images.edges.map((e) => e.node);
    const mainImage = images[0];

    const formattedPrice = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: selectedVariant.price.currencyCode,
    }).format(parseFloat(selectedVariant.price.amount));

    const handleAddToCart = async () => {
        if (!selectedVariant || adding) return;
        setAdding(true);
        const success = await addItem(selectedVariant.id);
        setAdding(false);
        if (success) {
            setAdded(true);
            setTimeout(() => {
                setAdded(false);
                onClose();
            }, 1200);
        }
    };

    return (
        <>
            {/* Overlay */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[80] transition-opacity duration-300"
                onClick={onClose}
                onKeyDown={(e) => e.key === "Escape" && onClose()}
                aria-hidden="true"
            />

            {/* Modal */}
            <div
                className="fixed inset-0 z-[85] flex items-center justify-center p-4"
                role="dialog"
                aria-modal="true"
                aria-label={`Quick view: ${product.title}`}
                onKeyDown={(e) => e.key === "Escape" && onClose()}
            >
                <div
                    className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-hidden animate-[scaleIn_0.3s_ease-out]"
                    style={{
                        animation: "scaleIn 0.3s ease-out",
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Close button */}
                    <div className="flex justify-end p-4 pb-0">
                        <button
                            onClick={onClose}
                            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-stone hover:text-charcoal transition-colors"
                            aria-label="Close quick view"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <div className="px-6 pb-6 overflow-y-auto max-h-[75vh]">
                        {/* Image */}
                        {mainImage && (
                            <div className="relative aspect-square rounded-xl overflow-hidden bg-cream-dark mb-5">
                                <img
                                    src={mainImage.url}
                                    alt={mainImage.altText || product.title}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        )}

                        {/* Title & Price */}
                        <h3 className="text-xl font-heading font-medium text-charcoal mb-1">
                            {product.title}
                        </h3>
                        <p className="text-xl font-heading font-semibold text-gold mb-4">
                            {formattedPrice}
                        </p>

                        {/* Variants */}
                        {variants.length > 1 && (
                            <div className="mb-5">
                                <label className="block text-xs font-medium tracking-wider uppercase text-stone mb-2">
                                    Select Variant
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {variants.map((v, i) => (
                                        <button
                                            key={v.id}
                                            onClick={() => setSelectedVariantIndex(i)}
                                            disabled={!v.availableForSale}
                                            className={`px-4 py-2 text-sm rounded-full border transition-all duration-300 btn-press ${i === selectedVariantIndex
                                                    ? "border-gold bg-gold/10 text-charcoal"
                                                    : "border-stone-light/30 text-stone hover:border-gold-muted"
                                                } ${!v.availableForSale ? "opacity-40 line-through cursor-not-allowed" : ""}`}
                                        >
                                            {v.title}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Description (truncated) */}
                        <p className="text-sm text-stone leading-relaxed mb-5 line-clamp-3">
                            {product.description}
                        </p>

                        {/* Add to Cart */}
                        <button
                            onClick={handleAddToCart}
                            disabled={adding || !selectedVariant?.availableForSale}
                            className={`w-full py-3.5 text-sm font-medium tracking-wider uppercase rounded-xl transition-all duration-300 btn-press disabled:cursor-not-allowed ${added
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
                                    Added to Cart!
                                </span>
                            ) : (
                                "Add to Cart"
                            )}
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes scaleIn {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </>
    );
}
