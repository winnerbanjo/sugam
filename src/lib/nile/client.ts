// Unified typed Nile Storefront API integration client
import {
  StoreStatusResponse,
  StoreResponseObject,
  Category,
  Product,
  ProductListingResponse,
  SizeGuideResponse,
  Cart,
  CartItem,
  CheckoutPayload,
  CheckoutResponseObject,
  PaymentInitializationResponse,
  CustomerProfile,
  CustomerOrder,
  ReviewListingResponse,
  CreateReviewPayload,
  Review,
  ApiResponse,
  ApiError,
} from '@/types/nile';
import { NILE_API_BASE, NILE_API_KEY, isLiveMode } from './config';
import {
  MOCK_STORE_STATUS,
  MOCK_STORE,
  MOCK_CATEGORIES,
  MOCK_PRODUCTS,
  MOCK_SIZE_GUIDE,
  MOCK_REVIEWS_BY_PRODUCT,
} from './mock-data';

export interface ListProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  is_featured?: boolean;
  sortBy?: 'createdAt' | 'updatedAt' | 'price' | 'newest' | 'topSellers';
  sortOrder?: 'asc' | 'desc';
  currency?: string;
}

class NileClient {
  private baseUrl: string;
  private apiKey: string;
  // Local in-memory mock state for preview mode
  private mockCart: Cart | null = null;
  private mockOrders: CustomerOrder[] = [];
  private mockCustomerToken = 'mock_jwt_sugam_user_token';

  constructor() {
    this.baseUrl = NILE_API_BASE.replace(/\/$/, '');
    this.apiKey = NILE_API_KEY;
  }

  private getHeaders(cartId?: string | null, customerToken?: string | null): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };

    if (this.apiKey) {
      headers['x-api-key'] = this.apiKey;
    }

    if (cartId) {
      headers['x-anonymous-cart-id'] = cartId;
    }

    if (customerToken) {
      headers['Authorization'] = `Bearer ${customerToken}`;
    }

    return headers;
  }

  private getBaseUrl(): string {
    if (typeof window !== 'undefined') {
      return '/api/nile';
    }
    return this.baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    cartId?: string | null,
    customerToken?: string | null
  ): Promise<T> {
    const base = this.getBaseUrl();
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${base}${cleanEndpoint}`;
    const headers = {
      ...this.getHeaders(cartId, customerToken),
      ...(options.headers as Record<string, string>),
    };

    const res = await fetch(url, {
      ...options,
      headers,
    });

    if (res.status === 429) {
      const retryAfter = parseInt(res.headers.get('Retry-After') || '5', 10);
      const error: ApiError = {
        status: 429,
        code: 'rate_limited',
        message: `Too many requests. Please retry in ${retryAfter} seconds.`,
        retryAfter,
      };
      throw error;
    }

    if (!res.ok) {
      let errorData: { error?: { code?: string; message?: string }; message?: string } = {};
      try {
        errorData = await res.json();
      } catch {
        // Fallback for non-JSON response
      }

      const code = errorData?.error?.code || (res.status === 503 ? 'store_paused' : 'api_error');
      const message = errorData?.error?.message || errorData?.message || `Request failed with status ${res.status}`;

      const error: ApiError = {
        status: res.status,
        code,
        message,
      };
      throw error;
    }

    return res.json();
  }

  // 1. STORE AVAILABILITY & STATUS
  async getStoreStatus(): Promise<StoreStatusResponse> {
    if (!isLiveMode()) {
      return MOCK_STORE_STATUS;
    }

    try {
      // /storefront/v1/status is a flat response
      return await this.request<StoreStatusResponse>('/storefront/v1/status', {
        cache: 'no-store',
      });
    } catch {
      // If network fails in preview, fallback to mock status
      return MOCK_STORE_STATUS;
    }
  }

  // 2. STORE IDENTITY & DETAILS
  async getStore(): Promise<StoreResponseObject> {
    if (!isLiveMode()) {
      return MOCK_STORE;
    }

    try {
      const res = await this.request<ApiResponse<StoreResponseObject>>('/storefront/v1/store');
      return res.responseObject;
    } catch {
      return MOCK_STORE;
    }
  }

  // 3. CATALOGUE - CATEGORIES
  async listCategories(): Promise<Category[]> {
    if (!isLiveMode()) {
      return MOCK_CATEGORIES;
    }

    try {
      const res = await this.request<ApiResponse<Category[]>>('/storefront/v1/categories');
      return res.responseObject;
    } catch {
      return MOCK_CATEGORIES;
    }
  }

  // 4. CATALOGUE - PRODUCTS
  async listProducts(params: ListProductsParams = {}): Promise<ProductListingResponse> {
    if (!isLiveMode()) {
      let filtered = [...MOCK_PRODUCTS];

      if (params.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter(
          (p) => p.name.toLowerCase().includes(q) || (p.description && p.description.toLowerCase().includes(q))
        );
      }

      if (params.category) {
        filtered = filtered.filter(
          (p) =>
            p.category?.uuid === params.category ||
            p.category?.name.toLowerCase() === params.category?.toLowerCase()
        );
      }

      if (params.is_featured) {
        filtered = filtered.filter((p) => (p.unitSold && p.unitSold > 100) || p.freeShipping);
      }

      if (params.sortBy) {
        if (params.sortBy === 'newest') {
          filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        } else if (params.sortBy === 'topSellers') {
          filtered.sort((a, b) => (b.unitSold || 0) - (a.unitSold || 0));
        } else if (params.sortBy === 'price') {
          const isAsc = params.sortOrder === 'asc';
          filtered.sort((a, b) => {
            const priceA = a.discountedPrice ?? a.price;
            const priceB = b.discountedPrice ?? b.price;
            return isAsc ? priceA - priceB : priceB - priceA;
          });
        }
      }

      const page = params.page || 1;
      const limit = params.limit || 20;
      const total = filtered.length;
      const totalPages = Math.ceil(total / limit) || 1;
      const start = (page - 1) * limit;
      const paginated = filtered.slice(start, start + limit);

      return {
        category: null,
        products: paginated,
        meta: {
          currentPage: page,
          totalPages,
          totalProducts: total,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      };
    }

    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.search) query.set('search', params.search);
    if (params.category) query.set('category', params.category);
    if (params.is_featured !== undefined) query.set('is_featured', String(params.is_featured));
    if (params.sortBy) query.set('sortBy', params.sortBy);
    if (params.sortOrder) query.set('sortOrder', params.sortOrder);
    if (params.currency) query.set('currency', params.currency);

    const queryString = query.toString();
    const endpoint = `/storefront/v1/products${queryString ? `?${queryString}` : ''}`;
    const res = await this.request<ApiResponse<ProductListingResponse>>(endpoint);
    return res.responseObject;
  }

  // 5. PRODUCT DETAIL
  async getProduct(uuid: string): Promise<Product> {
    if (!isLiveMode()) {
      const match = MOCK_PRODUCTS.find((p) => p.uuid === uuid);
      if (match) return match;
      throw { status: 404, code: 'not_found', message: 'Product not found.' };
    }

    const res = await this.request<ApiResponse<Product>>(`/storefront/v1/products/${uuid}`);
    return res.responseObject;
  }

  // 6. CATEGORY PRODUCTS
  async getCategoryProducts(
    categoryId: string,
    params: { page?: number; limit?: number } = {}
  ): Promise<ProductListingResponse> {
    if (!isLiveMode()) {
      return this.listProducts({ ...params, category: categoryId });
    }

    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    const endpoint = `/storefront/v1/categories/${categoryId}/products?${query.toString()}`;
    const res = await this.request<ApiResponse<ProductListingResponse>>(endpoint);
    return res.responseObject;
  }

  // 7. SIZE GUIDE
  async getSizeGuide(): Promise<SizeGuideResponse> {
    if (!isLiveMode()) {
      return MOCK_SIZE_GUIDE;
    }

    try {
      const res = await this.request<ApiResponse<{ available: boolean; sizeGuide: any }>>('/storefront/v1/size-guide');
      return res.responseObject;
    } catch {
      return { available: false, sizeGuide: null };
    }
  }

  // 8. CART - RETRIEVE
  async getCart(cartId?: string | null): Promise<Cart> {
    if (!isLiveMode()) {
      if (!this.mockCart) {
        this.mockCart = {
          cartId: cartId || 'mock-cart-' + Math.random().toString(36).substring(2, 9),
          items: [],
          total: 0,
        };
      }
      return this.mockCart;
    }

    const res = await this.request<ApiResponse<Cart>>('/storefront/v1/cart', {}, cartId);
    return res.responseObject;
  }

  // 9. CART - ADD ITEM
  async addCartItem(
    cartId: string | null,
    item: {
      productId: string;
      quantity: number;
      isVariant?: boolean;
      variantId?: string | null;
      customizationData?: Record<string, string> | null;
    }
  ): Promise<{ cart: Cart; item: CartItem }> {
    if (!isLiveMode()) {
      const cart = await this.getCart(cartId);
      const product = MOCK_PRODUCTS.find((p) => p.uuid === item.productId);
      if (!product) throw { status: 404, code: 'not_found', message: 'Product not found.' };

      let variant = null;
      let effectivePrice = product.discountedPrice ?? product.price;

      if (item.isVariant && item.variantId) {
        variant = product.productVariants?.find((v) => v.id === item.variantId) || null;
        if (variant) {
          effectivePrice = variant.discountedPrice ?? variant.price;
        }
      }

      // Check if existing item matches product AND variant
      const existingIdx = cart.items.findIndex(
        (i) => i.productId === item.productId && (item.variantId ? i.variantID === item.variantId : !i.variantID)
      );

      let createdItem: CartItem;
      if (existingIdx >= 0) {
        cart.items[existingIdx].quantity += item.quantity;
        createdItem = cart.items[existingIdx];
      } else {
        createdItem = {
          id: Math.floor(Math.random() * 9000) + 1000,
          cartId: cart.cartId,
          productId: item.productId,
          variantID: item.variantId || null,
          quantity: item.quantity,
          price: effectivePrice,
          customizationData: item.customizationData || null,
          product: {
            uuid: product.uuid,
            name: product.name,
            imageUrl: product.imageUrl,
            stock: product.stock,
            price: product.price,
            discountedPrice: product.discountedPrice,
            hasVariants: product.hasVariants,
            productStatus: product.productStatus || 'AVAILABLE',
            category: product.category ? { uuid: product.category.uuid, name: product.category.name } : undefined,
          },
          variant,
        };
        cart.items.push(createdItem);
      }

      cart.total = cart.items.reduce((sum, line) => sum + line.price * line.quantity, 0);
      return { cart, item: createdItem };
    }

    const res = await this.request<ApiResponse<CartItem>>(
      '/storefront/v1/cart/items',
      {
        method: 'POST',
        body: JSON.stringify(item),
      },
      cartId
    );

    // Re-fetch authoritative full cart
    const refreshedCart = await this.getCart(cartId);
    return { cart: refreshedCart, item: res.responseObject };
  }

  // 10. CART - UPDATE QUANTITY
  async updateCartItem(
    cartId: string,
    payload: {
      productId: string;
      quantity: number;
      isVariant?: boolean;
      variantId?: string | null;
    }
  ): Promise<Cart> {
    if (!isLiveMode()) {
      const cart = await this.getCart(cartId);
      const idx = cart.items.findIndex(
        (i) => i.productId === payload.productId && (payload.variantId ? i.variantID === payload.variantId : !i.variantID)
      );

      if (idx >= 0) {
        if (payload.quantity <= 0) {
          cart.items.splice(idx, 1);
        } else {
          cart.items[idx].quantity = payload.quantity;
        }
      }
      cart.total = cart.items.reduce((sum, line) => sum + line.price * line.quantity, 0);
      return cart;
    }

    await this.request(
      '/storefront/v1/cart/items',
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      cartId
    );

    return this.getCart(cartId);
  }

  // 11. CART - REMOVE LINE
  async removeCartItem(cartId: string, productId: string, variantId?: string | null): Promise<Cart> {
    if (!isLiveMode()) {
      const cart = await this.getCart(cartId);
      cart.items = cart.items.filter(
        (i) => !(i.productId === productId && (variantId ? i.variantID === variantId : !i.variantID))
      );
      cart.total = cart.items.reduce((sum, line) => sum + line.price * line.quantity, 0);
      return cart;
    }

    const query = variantId ? `?variantId=${encodeURIComponent(variantId)}` : '';
    await this.request(
      `/storefront/v1/cart/items/${productId}${query}`,
      {
        method: 'DELETE',
      },
      cartId
    );

    return this.getCart(cartId);
  }

  // 12. CART - CLEAR
  async clearCart(cartId: string): Promise<Cart> {
    if (!isLiveMode()) {
      this.mockCart = {
        cartId,
        items: [],
        total: 0,
      };
      return this.mockCart;
    }

    await this.request(
      '/storefront/v1/cart',
      {
        method: 'DELETE',
      },
      cartId
    );

    return {
      cartId,
      items: [],
      total: 0,
    };
  }

  // 13. CHECKOUT - CREATE ORDER
  async createCheckout(payload: CheckoutPayload): Promise<CheckoutResponseObject> {
    if (!isLiveMode()) {
      const numericId = Math.floor(Math.random() * 8000) + 2000;
      const orderRef = `ord_${numericId}_${Math.random().toString(36).substring(2, 8)}`;
      const newOrder: CustomerOrder = {
        id: numericId,
        storeId: 'sugam-store-main-001',
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        currency: payload.currency || 'NGN',
        grandTotal: payload.grandTotal,
        items: payload.items.map((it, idx) => ({
          id: 5000 + idx,
          productName: it.productName,
          quantity: it.quantity,
          productPrice: it.productPrice,
        })),
        payment: {
          id: 900 + numericId,
          method: 'PAYSTACK',
          status: 'UNPAID',
          reference: orderRef,
        },
        createdAt: new Date().toISOString(),
      };
      this.mockOrders.unshift(newOrder);

      return {
        id: numericId,
        storeId: 'sugam-store-main-001',
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        currency: payload.currency || 'NGN',
        subtotalAmount: payload.subtotalAmount,
        shippingFee: payload.shippingFee,
        grandTotal: payload.grandTotal,
        shippingAddress: payload.shippingAddress,
        orderReference: orderRef,
        items: payload.items.map((it, idx) => ({
          id: 5000 + idx,
          orderId: numericId,
          productId: it.productId,
          productName: it.productName,
          productPrice: it.productPrice,
          quantity: it.quantity,
          variantName: it.variantName,
        })),
        createdAt: new Date().toISOString(),
      };
    }

    const res = await this.request<ApiResponse<CheckoutResponseObject>>('/storefront/v1/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.responseObject;
  }

  // 14. CHECKOUT - START PAYMENT
  async startPayment(orderId: number): Promise<PaymentInitializationResponse> {
    if (!isLiveMode()) {
      const ref = `ord_${orderId}_ref`;
      return {
        authorizationUrl: `/order/confirmation?orderId=${orderId}&reference=${ref}&mockGateway=true`,
        paymentLink: `/order/confirmation?orderId=${orderId}&reference=${ref}&mockGateway=true`,
        reference: ref,
        provider: 'paystack',
        initializedPayment: {
          id: 991,
          orderId,
          method: 'PAYSTACK',
          status: 'PENDING_PAYMENT',
          amountMinor: 8750000,
          currency: 'NGN',
          reference: ref,
        },
      };
    }

    const res = await this.request<ApiResponse<PaymentInitializationResponse>>(
      `/storefront/v1/checkout/${orderId}/payment`,
      {
        method: 'POST',
        body: JSON.stringify({ orderId }),
      }
    );
    return res.responseObject;
  }

  // 15. CUSTOMER - SEND OTP
  async sendOtp(email: string): Promise<{ success: boolean; message: string }> {
    if (!isLiveMode()) {
      return { success: true, message: 'Verification code sent to ' + email + ' (Use 123456 in preview)' };
    }

    const res = await this.request<ApiResponse<null>>('/storefront/v1/customers/auth/sendOtp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    return { success: res.success, message: res.message };
  }

  // 16. CUSTOMER - VERIFY OTP
  async verifyOtp(email: string, otp: string): Promise<{ accessToken: string; refreshToken: string }> {
    if (!isLiveMode()) {
      if (otp === '123456' || otp.length === 6) {
        return {
          accessToken: this.mockCustomerToken,
          refreshToken: 'mock_refresh_token_sugam',
        };
      }
      throw { status: 400, code: 'invalid_otp', message: 'Invalid or expired OTP code.' };
    }

    const res = await this.request<ApiResponse<{ accessToken: string; refreshToken: string }>>(
      '/storefront/v1/customers/auth/verifyOtp',
      {
        method: 'POST',
        body: JSON.stringify({ email, otp }),
      }
    );
    return res.responseObject;
  }

  // 17. CUSTOMER - PROFILE
  async getCustomerProfile(customerToken: string): Promise<CustomerProfile> {
    if (!isLiveMode()) {
      return {
        id: 'cust-demo-ada-01',
        fullName: 'Ada Okafor',
        email: 'ada@sugam.ng',
        phone: '+234 801 234 5678',
        createdAt: '2026-01-10T11:00:00Z',
      };
    }

    const res = await this.request<ApiResponse<CustomerProfile>>(
      '/storefront/v1/customers/auth/profile',
      {},
      null,
      customerToken
    );
    return res.responseObject;
  }

  // 18. CUSTOMER - ORDER HISTORY
  async getCustomerOrders(customerToken: string): Promise<CustomerOrder[]> {
    if (!isLiveMode()) {
      if (this.mockOrders.length === 0) {
        this.mockOrders = [
          {
            id: 2561,
            storeId: 'sugam-store-main-001',
            status: 'PENDING',
            paymentStatus: 'PAID',
            currency: 'NGN',
            grandTotal: 87500,
            items: [
              { id: 5821, productName: 'Relaxed Tailored Linen Overshirt', quantity: 2, productPrice: 38500 },
              { id: 5822, productName: 'Precision Gooseneck Pour-Over Kettle (1.0L)', quantity: 1, productPrice: 28800 },
            ],
            payment: {
              id: 991,
              method: 'PAYSTACK',
              status: 'PAID',
              reference: 'ord_2561_7bd21c',
            },
            createdAt: '2026-02-14T10:41:02.000Z',
          },
        ];
      }
      return this.mockOrders;
    }

    const res = await this.request<ApiResponse<CustomerOrder[]>>(
      '/storefront/v1/customers/auth/orders',
      {},
      null,
      customerToken
    );
    return res.responseObject;
  }

  // 19. REVIEWS - LIST
  async listProductReviews(uuid: string, params: { page?: number; limit?: number } = {}): Promise<ReviewListingResponse> {
    if (!isLiveMode()) {
      const list = MOCK_REVIEWS_BY_PRODUCT[uuid] || [];
      return {
        reviews: list,
        meta: {
          page: params.page || 1,
          limit: params.limit || 10,
          total: list.length,
          totalPages: 1,
        },
      };
    }

    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    const endpoint = `/storefront/v1/products/${uuid}/reviews?${query.toString()}`;
    const res = await this.request<ApiResponse<ReviewListingResponse>>(endpoint);
    return res.responseObject;
  }

  // 20. REVIEWS - CREATE
  async createReview(payload: CreateReviewPayload): Promise<Review> {
    if (!isLiveMode()) {
      const newReview: Review = {
        id: 'rev-' + Math.random().toString(36).substring(2, 9),
        productId: payload.productId,
        reviewerName: payload.reviewerName,
        rating: payload.rating,
        comment: payload.comment,
        isVerifiedPurchase: Boolean(payload.isVerifiedPurchase),
        createdAt: new Date().toISOString(),
      };
      if (!MOCK_REVIEWS_BY_PRODUCT[payload.productId]) {
        MOCK_REVIEWS_BY_PRODUCT[payload.productId] = [];
      }
      MOCK_REVIEWS_BY_PRODUCT[payload.productId].unshift(newReview);
      return newReview;
    }

    const res = await this.request<ApiResponse<Review>>('/storefront/v1/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.responseObject;
  }
}

export const nile = new NileClient();
