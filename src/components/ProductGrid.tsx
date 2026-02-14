import { useState, useEffect, useMemo } from "react";
import { getProducts, type ShopifyProduct, type PageInfo } from "../lib/shopify";
import ProductCard from "./ProductCard";

interface ProductGridProps {
    onProductClick: (product: ShopifyProduct) => void;
    onQuickView?: (product: ShopifyProduct) => void;
}

type SortOption = "default" | "price-asc" | "price-desc" | "title-asc" | "title-desc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
    { value: "default", label: "Featured" },
    { value: "price-asc", label: "Price: Low → High" },
    { value: "price-desc", label: "Price: High → Low" },
    { value: "title-asc", label: "Name: A → Z" },
    { value: "title-desc", label: "Name: Z → A" },
];

export default function ProductGrid({ onProductClick, onQuickView }: ProductGridProps) {
    const [products, setProducts] = useState<ShopifyProduct[]>([]);
    const [pageInfo, setPageInfo] = useState<PageInfo | null>(null);
    const [cursor, setCursor] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [sortBy, setSortBy] = useState<SortOption>("default");

    // Fetch products
    useEffect(() => {
        async function load() {
            setLoading(true);
            try {
                const data = await getProducts(12, null);
                setProducts(data.products);
                setPageInfo(data.pageInfo);
                setCursor(data.pageInfo.endCursor);
            } catch (e) {
                console.error("Failed to load products:", e);
            }
            setLoading(false);
        }
        load();
    }, []);

    const loadMore = async () => {
        if (!cursor || loadingMore) return;
        setLoadingMore(true);
        try {
            const data = await getProducts(12, cursor);
            setProducts((prev) => [...prev, ...data.products]);
            setPageInfo(data.pageInfo);
            setCursor(data.pageInfo.endCursor);
        } catch (e) {
            console.error("Load more error:", e);
        }
        setLoadingMore(false);
    };

    // Sort products
    const sortedProducts = useMemo(() => {
        if (sortBy === "default") return products;
        const sorted = [...products];
        sorted.sort((a, b) => {
            switch (sortBy) {
                case "price-asc":
                    return parseFloat(a.priceRange.minVariantPrice.amount) - parseFloat(b.priceRange.minVariantPrice.amount);
                case "price-desc":
                    return parseFloat(b.priceRange.minVariantPrice.amount) - parseFloat(a.priceRange.minVariantPrice.amount);
                case "title-asc":
                    return a.title.localeCompare(b.title);
                case "title-desc":
                    return b.title.localeCompare(a.title);
                default:
                    return 0;
            }
        });
        return sorted;
    }, [products, sortBy]);

    if (loading) {
        return (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="bg-cream-dark rounded-xl aspect-[3/4] animate-pulse" />
                ))}
            </div>
        );
    }

    if (!products.length) {
        return (
            <div className="text-center py-12 text-stone">
                <p className="text-lg font-heading">No products available</p>
                <p className="text-sm mt-1">Check back soon for new arrivals.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">
            {/* Sort Bar */}
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
                <p className="text-xs text-stone">
                    {products.length} product{products.length !== 1 ? "s" : ""}
                </p>
                <div className="relative">
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                        className="appearance-none bg-transparent text-xs text-stone font-medium tracking-wider uppercase cursor-pointer pr-5 focus:outline-none focus:text-charcoal transition-colors hover:text-charcoal"
                        aria-label="Sort products"
                    >
                        {SORT_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                    <svg
                        className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 text-stone pointer-events-none"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                </div>
            </div>

            {/* Product Grid */}
            <div className="flex-1 overflow-y-auto scrollbar-hide">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {sortedProducts.map((product, index) => (
                        <div
                            key={product.id}
                            className="fade-in"
                            style={{ animationDelay: `${index * 60}ms` }}
                        >
                            <ProductCard
                                product={product}
                                onProductClick={onProductClick}
                                onQuickView={onQuickView}
                            />
                        </div>
                    ))}
                </div>

                {/* Load More */}
                {pageInfo?.hasNextPage && (
                    <div className="text-center mt-6 pb-4">
                        <button
                            onClick={loadMore}
                            disabled={loadingMore}
                            className="px-8 py-3 text-xs font-medium tracking-wider uppercase text-charcoal border border-charcoal/20 rounded-full hover:bg-charcoal hover:text-white transition-all duration-300 btn-press disabled:opacity-50"
                        >
                            {loadingMore ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="w-3 h-3 border border-current/30 border-t-current rounded-full animate-spin" />
                                    Loading…
                                </span>
                            ) : (
                                "Load More"
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
