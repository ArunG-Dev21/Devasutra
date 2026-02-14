// ─── Shopify Storefront API Client ───────────────────────────────────────────
// All GraphQL queries are co-located here for easy editing.
// PUBLIC_ env vars are inlined by Astro/Vite at build time into client bundles.

const domain = import.meta.env.PUBLIC_SHOPIFY_DOMAIN;
const storefrontToken = import.meta.env.PUBLIC_SHOPIFY_STOREFRONT_TOKEN;
const endpoint = `https://${domain}/api/2025-01/graphql.json`;

// ─── Public URLs ─────────────────────────────────────────────────────────────

export function getShopifyCartUrl(): string {
  return `https://${domain}/cart`;
}


// ─── Generic Fetch ───────────────────────────────────────────────────────────

async function shopifyFetch<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": storefrontToken,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`Shopify API request failed: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();

  if (json.errors) {
    console.error("Shopify GraphQL errors:", json.errors);
    throw new Error(json.errors[0].message);
  }

  return json.data as T;
}

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ShopifyImage {
  url: string;
  altText: string | null;
}

export interface ShopifyPrice {
  amount: string;
  currencyCode: string;
}

export interface ShopifyVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  price: ShopifyPrice;
}

export interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  description: string;
  descriptionHtml: string;
  featuredImage: ShopifyImage | null;
  images: { edges: { node: ShopifyImage }[] };
  variants: { edges: { node: ShopifyVariant }[] };
  priceRange: {
    minVariantPrice: ShopifyPrice;
  };
}

export interface PageInfo {
  hasNextPage: boolean;
  endCursor: string | null;
}

export interface CartLine {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    price: ShopifyPrice;
    product: {
      title: string;
      handle: string;
      featuredImage: ShopifyImage | null;
    };
  };
}

export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  lines: CartLine[];
  cost: {
    subtotalAmount: ShopifyPrice;
    totalAmount: ShopifyPrice;
  };
}

interface CartUserError {
  field: string[] | null;
  message: string;
  code: string;
}

// ─── Fragments ───────────────────────────────────────────────────────────────

const CART_FRAGMENT = `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    lines(first: 50) {
      edges {
        node {
          id
          quantity
          merchandise {
            ... on ProductVariant {
              id
              title
              price {
                amount
                currencyCode
              }
              product {
                title
                handle
                featuredImage {
                  url
                  altText
                }
              }
            }
          }
        }
      }
    }
    cost {
      subtotalAmount {
        amount
        currencyCode
      }
      totalAmount {
        amount
        currencyCode
      }
    }
  }
`;

// ─── Product Queries ─────────────────────────────────────────────────────────

const PRODUCTS_QUERY = `
  query Products($first: Int!, $after: String) {
    products(first: $first, after: $after) {
      pageInfo {
        hasNextPage
        endCursor
      }
      edges {
        node {
          id
          title
          handle
          description
          descriptionHtml
          featuredImage {
            url
            altText
          }
          images(first: 5) {
            edges {
              node {
                url
                altText
              }
            }
          }
          variants(first: 10) {
            edges {
              node {
                id
                title
                availableForSale
                price {
                  amount
                  currencyCode
                }
              }
            }
          }
          priceRange {
            minVariantPrice {
              amount
              currencyCode
            }
          }
        }
      }
    }
  }
`;

const PRODUCT_BY_HANDLE_QUERY = `
  query ProductByHandle($handle: String!) {
    productByHandle(handle: $handle) {
      id
      title
      handle
      description
      descriptionHtml
      featuredImage {
        url
        altText
      }
      images(first: 10) {
        edges {
          node {
            url
            altText
          }
        }
      }
      variants(first: 20) {
        edges {
          node {
            id
            title
            availableForSale
            price {
              amount
              currencyCode
            }
          }
        }
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
    }
  }
`;

const RECOMMENDED_PRODUCTS_QUERY = `
  query RecommendedProducts($productId: ID!) {
    productRecommendations(productId: $productId) {
      id
      title
      handle
      featuredImage {
        url
        altText
      }
      variants(first: 1) {
        edges {
          node {
            id
            title
            availableForSale
            price {
              amount
              currencyCode
            }
          }
        }
      }
      priceRange {
        minVariantPrice {
          amount
          currencyCode
        }
      }
    }
  }
`;

// ─── Cart Mutations ──────────────────────────────────────────────────────────

const CREATE_CART_MUTATION = `
  ${CART_FRAGMENT}
  mutation CreateCart($input: CartInput!) {
    cartCreate(input: $input) {
      cart { ...CartFields }
      userErrors { field message code }
    }
  }
`;

const ADD_TO_CART_MUTATION = `
  ${CART_FRAGMENT}
  mutation AddToCart($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart { ...CartFields }
      userErrors { field message code }
    }
  }
`;

const UPDATE_CART_LINES_MUTATION = `
  ${CART_FRAGMENT}
  mutation UpdateCartLines($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart { ...CartFields }
      userErrors { field message code }
    }
  }
`;

const REMOVE_CART_LINES_MUTATION = `
  ${CART_FRAGMENT}
  mutation RemoveCartLines($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart { ...CartFields }
      userErrors { field message code }
    }
  }
`;

const GET_CART_QUERY = `
  ${CART_FRAGMENT}
  query GetCart($cartId: ID!) {
    cart(id: $cartId) { ...CartFields }
  }
`;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseCart(raw: any): Cart {
  return {
    id: raw.id,
    checkoutUrl: raw.checkoutUrl,
    totalQuantity: raw.totalQuantity,
    lines: raw.lines.edges.map((e: any) => e.node),
    cost: raw.cost,
  };
}

function throwOnUserErrors(userErrors: CartUserError[] | undefined, context: string) {
  if (userErrors && userErrors.length > 0) {
    const msg = userErrors.map((e) => e.message).join(", ");
    console.error(`Shopify ${context} userErrors:`, userErrors);
    throw new Error(`${context}: ${msg}`);
  }
}

// ─── Product API ─────────────────────────────────────────────────────────────

export async function getProducts(
  first: number = 8,
  after?: string
): Promise<{ products: ShopifyProduct[]; pageInfo: PageInfo }> {
  const data = await shopifyFetch<{
    products: { edges: { node: ShopifyProduct }[]; pageInfo: PageInfo };
  }>(PRODUCTS_QUERY, { first, after });

  return {
    products: data.products.edges.map((e) => e.node),
    pageInfo: data.products.pageInfo,
  };
}

export async function getProductByHandle(handle: string): Promise<ShopifyProduct | null> {
  const data = await shopifyFetch<{ productByHandle: ShopifyProduct | null }>(
    PRODUCT_BY_HANDLE_QUERY,
    { handle }
  );
  return data.productByHandle;
}

export async function getRecommendedProducts(productId: string): Promise<ShopifyProduct[]> {
  try {
    const data = await shopifyFetch<{ productRecommendations: ShopifyProduct[] | null }>(
      RECOMMENDED_PRODUCTS_QUERY,
      { productId }
    );
    return data.productRecommendations || [];
  } catch {
    return [];
  }
}

// ─── Cart API ────────────────────────────────────────────────────────────────

export async function createCart(variantId: string, quantity: number = 1): Promise<Cart> {
  const data = await shopifyFetch<{ cartCreate: { cart: any; userErrors: CartUserError[] } }>(
    CREATE_CART_MUTATION,
    { input: { lines: [{ merchandiseId: variantId, quantity }] } }
  );
  throwOnUserErrors(data.cartCreate.userErrors, "cartCreate");
  if (!data.cartCreate.cart) throw new Error("Cart creation returned no cart object");
  return parseCart(data.cartCreate.cart);
}

export async function addToCart(
  cartId: string,
  variantId: string,
  quantity: number = 1
): Promise<Cart> {
  const data = await shopifyFetch<{ cartLinesAdd: { cart: any; userErrors: CartUserError[] } }>(
    ADD_TO_CART_MUTATION,
    { cartId, lines: [{ merchandiseId: variantId, quantity }] }
  );
  throwOnUserErrors(data.cartLinesAdd.userErrors, "cartLinesAdd");
  if (!data.cartLinesAdd.cart) throw new Error("cartLinesAdd returned no cart object");
  return parseCart(data.cartLinesAdd.cart);
}

export async function updateCartLine(
  cartId: string,
  lineId: string,
  quantity: number
): Promise<Cart> {
  const data = await shopifyFetch<{ cartLinesUpdate: { cart: any; userErrors: CartUserError[] } }>(
    UPDATE_CART_LINES_MUTATION,
    { cartId, lines: [{ id: lineId, quantity }] }
  );
  throwOnUserErrors(data.cartLinesUpdate.userErrors, "cartLinesUpdate");
  if (!data.cartLinesUpdate.cart) throw new Error("cartLinesUpdate returned no cart object");
  return parseCart(data.cartLinesUpdate.cart);
}

export async function removeCartLines(
  cartId: string,
  lineIds: string[]
): Promise<Cart> {
  const data = await shopifyFetch<{ cartLinesRemove: { cart: any; userErrors: CartUserError[] } }>(
    REMOVE_CART_LINES_MUTATION,
    { cartId, lineIds }
  );
  throwOnUserErrors(data.cartLinesRemove.userErrors, "cartLinesRemove");
  if (!data.cartLinesRemove.cart) throw new Error("cartLinesRemove returned no cart object");
  return parseCart(data.cartLinesRemove.cart);
}

export async function getCart(cartId: string): Promise<Cart | null> {
  try {
    const data = await shopifyFetch<{ cart: any | null }>(GET_CART_QUERY, { cartId });
    return data.cart ? parseCart(data.cart) : null;
  } catch {
    return null;
  }
}
