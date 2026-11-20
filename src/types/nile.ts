// Nile Storefront API Type Definitions
// Documentation: https://app.nile.ng/docs

export type StoreState = 'active' | 'paused' | 'unavailable';
export type StoreUnavailableReason = 'development' | 'inactive' | 'suspended' | 'paused';

export interface StoreStatusResponse {
  state: StoreState;
  reason?: StoreUnavailableReason;
  message?: string;
  store: {
    name: string;
    storeUrl: string;
    logo?: string | null;
    notice?: string | null;
    email?: string | null;
    phone?: string | null;
    whatsappPhone?: string | null;
    status: string;
    storeFrontActive: boolean;
  };
  livemode: boolean;
  requestId: string;
}

export interface StoreResponseObject {
  id: string;
  name: string;
  storeUrl: string;
  status: string;
  whitelabel: boolean;
  logo: string | null;
  banner: string | null;
  about: string | null;
  contact: {
    email: string | null;
    phone: string | null;
    website: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
  };
  socials: {
    instagram: string | null;
    twitter: string | null;
    whatsappLink: string | null;
    whatsappPhone: string | null;
    facebook: string | null;
    linkedin: string | null;
  };
  currency: {
    base: string;
    legacy: string;
  };
  settings: {
    storeFrontActive: boolean;
    storeNotice: string | null;
    language: string;
    theme?: {
      name: string;
      colors?: string;
      logo?: string | null;
      fonts?: string | null;
      images?: string | null;
      backgrounds?: string | null;
      headerMedia?: string | null;
    };
    hours?: {
      enabled: boolean;
      schedule: unknown;
    };
    shipping?: {
      feeActive: boolean;
      freeShippingThreshold: number | null;
      defaultShippingFee?: number;
    };
  };
  paymentMethods: {
    connectedGateways: Array<{
      provider: string;
      environment: string;
      connectedAt: string;
    }>;
    preferredGatewayProvider: string;
  };
  storeWideDiscount?: {
    isEnabled: boolean;
    type: 'PERCENTAGE' | 'FIXED';
    value: number;
    startDate: string | null;
    endDate: string | null;
  } | null;
}

export interface Category {
  id: number;
  uuid: string;
  name: string;
  description?: string | null;
  parentId?: number | null;
  parentCategory?: Category | null;
  productCount?: number;
  imageUrl?: string | null;
  imageUrls?: string[];
  products?: Product[];
}

export interface ProductAttribute {
  name: string;
}

export interface AttributeValue {
  attribute: { name: string };
  productAttribute: { name: string };
}

export interface ProductVariant {
  id: string;
  sku?: string;
  quantity: number;
  price: number;
  discountedPrice?: number | null;
  attributes: Array<{
    attribute: { name: string };
    productAttribute: { name: string };
  }>;
}

export interface Product {
  id: number;
  uuid: string;
  name: string;
  description?: string | null;
  price: number;
  discountedPrice?: number | null;
  stock: number;
  hasVariants: boolean;
  unitSold?: number;
  minimumOrderQuantity?: number;
  freeShipping?: boolean;
  isSoldOut?: boolean;
  isPreorder?: boolean;
  imageUrl?: string | null;
  imageUrls?: string[];
  publishStatus?: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED';
  productStatus?: 'AVAILABLE' | 'OUT_OF_STOCK' | 'DISCONTINUED';
  category?: {
    uuid: string;
    name: string;
    description?: string | null;
    parentId?: number | null;
  } | null;
  categories?: Category[];
  attributesValues?: AttributeValue[];
  productVariants?: ProductVariant[];
  customizationEnabled?: boolean;
  customizationPlaceholder?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalProducts: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ProductListingResponse {
  category: Category | null;
  products: Product[];
  meta: PaginationMeta;
}

export interface SizeGuideTool {
  id: string;
  name: string;
  description?: string;
  contentType: 'IMAGE' | 'TEXT' | 'VIDEO' | 'AUDIO' | 'LINK';
  content: {
    images?: string[];
    text?: string;
    url?: string;
  };
  updatedAt?: string;
}

export interface SizeGuideResponse {
  available: boolean;
  sizeGuide: SizeGuideTool | null;
}

export interface CartItemProduct {
  uuid: string;
  name: string;
  imageUrl?: string | null;
  stock: number;
  price: number;
  discountedPrice?: number | null;
  hasVariants: boolean;
  productStatus: string;
  category?: {
    uuid: string;
    name: string;
  };
}

export interface CartItem {
  id: number;
  cartId: string;
  productId: string;
  variantID?: string | null;
  quantity: number;
  price: number;
  customizationData?: Record<string, string> | null;
  product?: CartItemProduct;
  variant?: ProductVariant | null;
  productAttributeValue?: unknown;
}

export interface Cart {
  cartId: string;
  items: CartItem[];
  total: number;
}

export interface CheckoutItemPayload {
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  productImage?: string;
  variantName?: string;
  variantId?: string;
}

export interface CheckoutPayload {
  customerFullName: string;
  customerEmail: string;
  customerPhone: string;
  customerCity: string;
  customerState: string;
  customerCountry: string;
  cartId: string;
  currency: string;
  salesChannel: string;
  items: CheckoutItemPayload[];
  shippingFee: number;
  shippingAddress: string;
  shippingZoneName?: string;
  subtotalAmount: number;
  grandTotal: number;
}

export interface CheckoutResponseObject {
  id: number;
  storeId: string;
  customerId?: string;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentStatus: 'UNPAID' | 'PAID' | 'FAILED' | 'PENDING';
  currency: string;
  subtotalAmount: number;
  shippingFee: number;
  taxAmount?: number;
  discountAmount?: number;
  grandTotal: number;
  amountDue?: number;
  shippingAddress: string;
  orderReference?: string;
  items: Array<{
    id: number;
    orderId: number;
    productId: string;
    productName: string;
    productPrice: number;
    quantity: number;
    variantName?: string;
  }>;
  createdAt: string;
}

export interface PaymentInitializationResponse {
  paymentLink?: string;
  authorizationUrl: string;
  reference: string;
  provider: string;
  initializedPayment?: {
    id: number;
    orderId: number;
    method: string;
    status: string;
    amountMinor: number;
    currency: string;
    reference: string;
  };
}

export interface CustomerProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  createdAt?: string;
}

export interface CustomerOrderItem {
  id: number;
  productName: string;
  quantity: number;
  productPrice: number;
}

export interface CustomerOrder {
  id: number;
  storeId: string;
  status: string;
  paymentStatus: 'PAID' | 'UNPAID' | 'PENDING' | 'FAILED';
  currency: string;
  grandTotal: number;
  items: CustomerOrderItem[];
  payment?: {
    id: number;
    method: string;
    status: string;
    reference: string;
  };
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface ReviewListingResponse {
  reviews: Review[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateReviewPayload {
  productId: string;
  reviewerName: string;
  reviewerEmail: string;
  rating: number;
  comment: string;
  orderId?: string;
  isVerifiedPurchase?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  responseObject: T;
  statusCode?: number;
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
  retryAfter?: number;
}
