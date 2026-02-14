import { useState } from "react";
import ProductGrid from "./ProductGrid";
import ProductDetail from "./ProductDetail";
import QuickViewModal from "./QuickViewModal";
import type { ShopifyProduct } from "../lib/shopify";

const TABS = ["Available Products"] as const;

export default function ProductSection() {
    const [activeTab, setActiveTab] = useState(0);
    const [selectedProduct, setSelectedProduct] = useState<ShopifyProduct | null>(null);
    const [quickViewProduct, setQuickViewProduct] = useState<ShopifyProduct | null>(null);

    const handleProductClick = (product: ShopifyProduct) => {
        setSelectedProduct(product);
    };

    const handleQuickView = (product: ShopifyProduct) => {
        setQuickViewProduct(product);
    };

    return (
        <div className="flex flex-col h-full">
            {/* Tabs */}
            <div className="flex items-center gap-6 border-b border-gold-muted/10 mb-4 flex-shrink-0">
                {TABS.map((tab, i) => (
                    <button
                        key={tab}
                        onClick={() => {
                            setActiveTab(i);
                            setSelectedProduct(null);
                        }}
                        className={`pb-3 text-sm font-medium tracking-wider uppercase transition-all duration-300 border-b-2 ${i === activeTab
                            ? "text-charcoal border-gold"
                            : "text-stone border-transparent hover:text-charcoal hover:border-gold-muted/30"
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="flex-1 min-h-0">
                {selectedProduct ? (
                    <ProductDetail
                        product={selectedProduct}
                        onBack={() => setSelectedProduct(null)}
                    />
                ) : (
                    <ProductGrid
                        onProductClick={handleProductClick}
                        onQuickView={handleQuickView}
                    />
                )}
            </div>

            {/* Quick View Modal */}
            {quickViewProduct && (
                <QuickViewModal
                    product={quickViewProduct}
                    onClose={() => setQuickViewProduct(null)}
                />
            )}
        </div>
    );
}
