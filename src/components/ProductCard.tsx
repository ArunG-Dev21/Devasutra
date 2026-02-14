import { useState } from "react";
import { addItem, $cart } from "../stores/cart";
import { useStore } from "@nanostores/react";
import type { ShopifyProduct } from "../lib/shopify";

interface ProductCardProps {
    product: ShopifyProduct;
    onProductClick: (product: ShopifyProduct) => void;
    onQuickView?: (product: ShopifyProduct) => void;
}

export default function ProductCard({ product, onProductClick, onQuickView }: ProductCardProps) {
    const [adding, setAdding] = useState(false);
    const [added, setAdded] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isHovered, setIsHovered] = useState(false);
    const cart = useStore($cart);

    const price = product.priceRange.minVariantPrice;
    const formattedPrice = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: price.currencyCode,
    }).format(parseFloat(price.amount));

    const variantId = product.variants.edges[0]?.node.id;

    // Primary and secondary (hover) images
    const primaryImage = product.featuredImage;
    const secondaryImage = product.images.edges.length > 1
        ? product.images.edges[1].node
        : null;

    const handleAddToCart = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!variantId || adding) return;

        setAdding(true);
        setAdded(false);
        const success = await addItem(variantId);
        setAdding(false);

        if (success) {
            setAdded(true);
            setTimeout(() => setAdded(false), 2000);
        }
    };

    const handleQuickView = (e: React.MouseEvent) => {
        e.stopPropagation();
        onQuickView?.(product);
    };

    return (
        <div
            onClick={() => onProductClick(product)}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="group cursor-pointer bg-white rounded-xl overflow-hidden hover-lift border border-gold-muted/8"
        >
            {/* Image with hover swap */}
            <div className="relative aspect-square overflow-hidden bg-cream-dark">
                {primaryImage && (
                    <img
                        src={primaryImage.url}
                        alt={primaryImage.altText || product.title}
                        loading="lazy"
                        onLoad={() => setImageLoaded(true)}
                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${imageLoaded ? "opacity-100" : "opacity-0"
                            } ${isHovered && secondaryImage ? "opacity-0 scale-105" : "group-hover:scale-105"}`}
                    />
                )}
                {/* Secondary image on hover */}
                {secondaryImage && (
                    <img
                        src={secondaryImage.url}
                        alt={secondaryImage.altText || `${product.title} alternate view`}
                        loading="lazy"
                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${isHovered ? "opacity-100 scale-100" : "opacity-0 scale-105"
                            }`}
                    />
                )}
                {!imageLoaded && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 border-2 border-gold-muted/30 border-t-gold rounded-full animate-spin" />
                    </div>
                )}

                {/* Quick View overlay */}
                <div className={`absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center`}>
                    {onQuickView && (
                        <button
                            onClick={handleQuickView}
                            className={`flex items-center gap-2 px-4 py-2 bg-white/95 text-charcoal text-xs font-medium tracking-wider uppercase rounded-full shadow-md transition-all duration-300 btn-press ${isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
                                }`}
                            aria-label={`Quick view ${product.title}`}
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Quick View
                        </button>
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                <h3 className="text-sm font-medium text-charcoal mb-1 truncate group-hover:text-gold transition-colors duration-300">
                    {product.title}
                </h3>
                <p className="text-base font-heading font-semibold text-charcoal mb-3">
                    {formattedPrice}
                </p>

                {/* Error display */}
                {cart.error && adding === false && (
                    <p className="text-xs text-red-500 mb-2">{cart.error}</p>
                )}

                <button
                    onClick={handleAddToCart}
                    disabled={adding}
                    className={`w-full py-2.5 text-xs font-medium tracking-wider uppercase rounded-lg transition-all duration-300 btn-press disabled:cursor-not-allowed ${added
                            ? "bg-green-600 text-white"
                            : "bg-charcoal text-white hover:bg-gold disabled:opacity-50"
                        }`}
                >
                    {adding ? (
                        <span className="flex items-center justify-center gap-2">
                            <span className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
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
            </div>
        </div>
    );
}
