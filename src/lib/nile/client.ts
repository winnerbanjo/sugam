// Typed Nile Storefront API client. All commerce data comes from Nile.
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
import { NILE_API_BASE, NILE_API_KEY } from './config';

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
  private baseUrl = NILE_API_BASE.replace(/\/$/, '');
  private apiKey = NILE_API_KEY.trim();

  private getHeaders(cartId?: string | null, customerToken?: string | null): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'x-api-key': this.apiKey,
    };

    if (cartId) headers['x-anonymous-cart-id'] = cartId;
    if (customerToken) headers.Authorization = `Bearer ${customerToken}`;
    return headers;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    cartId?: string | null,
    customerToken?: string | null
  ): Promise<T> {
    if (!this.apiKey) {
      throw { status: 500, code: 'missing_api_key', message: 'Store services are temporarily unavailable.' } satisfies ApiError;
    }

    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const res = await fetch(`${this.baseUrl}${cleanEndpoint}`, {
      ...options,
      headers: {
        ...this.getHeaders(cartId, customerToken),
        ...(options.headers as Record<string, string>),
      },
      cache: options.cache ?? 'no-store',
    });

    if (res.status === 429) {
      const retryAfter = parseInt(res.headers.get('Retry-After') || '5', 10);
      throw {
        status: 429,
        code: 'rate_limited',
        message: `Too many requests. Please retry in ${retryAfter} seconds.`,
        retryAfter,
      } satisfies ApiError;
    }

    if (!res.ok) {
      let errorData: { error?: { code?: string; message?: string }; message?: string } = {};
      try {
        errorData = await res.json();
      } catch {
        // Some Nile errors do not include a JSON response body.
      }

      throw {
        status: res.status,
        code: errorData?.error?.code || (res.status === 503 ? 'store_paused' : 'api_error'),
        message: (errorData?.error?.message || errorData?.message || `Request failed with status ${res.status}`).replace(/nile/gi, 'the store'),
      } satisfies ApiError;
    }

    return res.json();
  }

  async getStoreStatus(): Promise<StoreStatusResponse> {
    return this.request<StoreStatusResponse>('/storefront/v1/status');
  }

  async getStore(): Promise<StoreResponseObject> {
    const res = await this.request<ApiResponse<StoreResponseObject>>('/storefront/v1/store');
    return res.responseObject;
  }

  async listCategories(): Promise<Category[]> {
    const res = await this.request<ApiResponse<Category[]>>('/storefront/v1/categories');
    return res.responseObject;
  }

  async listProducts(params: ListProductsParams = {}): Promise<ProductListingResponse> {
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

  async getProduct(uuid: string): Promise<Product> {
    const res = await this.request<ApiResponse<Product>>(`/storefront/v1/products/${encodeURIComponent(uuid)}`);
    return res.responseObject;
  }

  async getCategoryProducts(
    categoryId: string,
    params: { page?: number; limit?: number } = {}
  ): Promise<ProductListingResponse> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    const suffix = query.toString() ? `?${query.toString()}` : '';
    const res = await this.request<ApiResponse<ProductListingResponse>>(
      `/storefront/v1/categories/${encodeURIComponent(categoryId)}/products${suffix}`
    );
    return res.responseObject;
  }

  async getSizeGuide(): Promise<SizeGuideResponse> {
    const res = await this.request<ApiResponse<SizeGuideResponse>>('/storefront/v1/size-guide');
    return res.responseObject;
  }

  async getCart(cartId?: string | null): Promise<Cart> {
    const res = await this.request<ApiResponse<Cart>>('/storefront/v1/cart', {}, cartId);
    return res.responseObject;
  }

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
    const res = await this.request<ApiResponse<CartItem>>(
      '/storefront/v1/cart/items',
      { method: 'POST', body: JSON.stringify(item) },
      cartId
    );
    const cart = await this.getCart(cartId);
    return { cart, item: res.responseObject };
  }

  async updateCartItem(
    cartId: string,
    payload: { productId: string; quantity: number; isVariant?: boolean; variantId?: string | null }
  ): Promise<Cart> {
    await this.request('/storefront/v1/cart/items', { method: 'PATCH', body: JSON.stringify(payload) }, cartId);
    return this.getCart(cartId);
  }

  async removeCartItem(cartId: string, productId: string, variantId?: string | null): Promise<Cart> {
    const query = variantId ? `?variantId=${encodeURIComponent(variantId)}` : '';
    await this.request(
      `/storefront/v1/cart/items/${encodeURIComponent(productId)}${query}`,
      { method: 'DELETE' },
      cartId
    );
    return this.getCart(cartId);
  }

  async clearCart(cartId: string): Promise<Cart> {
    await this.request('/storefront/v1/cart', { method: 'DELETE' }, cartId);
    return this.getCart(cartId);
  }

  async createCheckout(payload: CheckoutPayload): Promise<CheckoutResponseObject> {
    const res = await this.request<ApiResponse<CheckoutResponseObject>>('/storefront/v1/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.responseObject;
  }

  async startPayment(orderId: number): Promise<PaymentInitializationResponse> {
    const res = await this.request<ApiResponse<PaymentInitializationResponse>>(
      `/storefront/v1/checkout/${orderId}/payment`,
      { method: 'POST', body: JSON.stringify({ orderId }) }
    );
    return res.responseObject;
  }

  async sendOtp(email: string): Promise<{ success: boolean; message: string }> {
    const res = await this.request<ApiResponse<null>>('/storefront/v1/customers/auth/sendOtp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    return { success: res.success, message: res.message };
  }

  async verifyOtp(email: string, otp: string): Promise<{ accessToken: string; refreshToken: string }> {
    const res = await this.request<ApiResponse<{ accessToken: string; refreshToken: string }>>(
      '/storefront/v1/customers/auth/verifyOtp',
      { method: 'POST', body: JSON.stringify({ email, otp }) }
    );
    return res.responseObject;
  }

  async getCustomerProfile(customerToken: string): Promise<CustomerProfile> {
    const res = await this.request<ApiResponse<CustomerProfile>>(
      '/storefront/v1/customers/auth/profile', {}, null, customerToken
    );
    return res.responseObject;
  }

  async getCustomerOrders(customerToken: string): Promise<CustomerOrder[]> {
    const res = await this.request<ApiResponse<CustomerOrder[]>>(
      '/storefront/v1/customers/auth/orders', {}, null, customerToken
    );
    return res.responseObject;
  }

  async listProductReviews(
    uuid: string,
    params: { page?: number; limit?: number } = {}
  ): Promise<ReviewListingResponse> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    const suffix = query.toString() ? `?${query.toString()}` : '';
    const res = await this.request<ApiResponse<ReviewListingResponse>>(
      `/storefront/v1/products/${encodeURIComponent(uuid)}/reviews${suffix}`
    );
    return res.responseObject;
  }

  async createReview(payload: CreateReviewPayload): Promise<Review> {
    const res = await this.request<ApiResponse<Review>>('/storefront/v1/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.responseObject;
  }
}

export const nile = new NileClient();
