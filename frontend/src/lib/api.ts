import {
  FALLBACK_CATEGORIES,
  FALLBACK_GALLERY_ITEMS,
  FALLBACK_MENU_ITEMS,
  FALLBACK_SHOP_PROFILE,
} from '@/data/fallbackData';
import type {
  ApiErrorResponse,
  CategorySummary,
  DataSourceMode,
  DietaryTag,
  GalleryItem,
  GalleryResponse,
  InquiryPayload,
  InquiryRecord,
  MenuCategoryId,
  MenuResponse,
  OrderRecord,
  OrderRequest,
  ShopProfile,
  ValidationErrorDetail,
} from '@/types/kofi';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export class KofiApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: ValidationErrorDetail[];

  constructor(
    message: string,
    status = 0,
    code = 'API_ERROR',
    details?: ValidationErrorDetail[],
  ) {
    super(message);
    this.name = 'KofiApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiReadResult<T> {
  data: T;
  source: DataSourceMode;
}

function buildUrl(path: string): string {
  return `${API_BASE}${path}`;
}

async function fetchJsonStrict<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildUrl(path), {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.toLowerCase().includes('application/json');

  if (!isJson) {
    throw new KofiApiError(
      'KOFI API server is not reachable (received non-JSON response). Start the backend API server on port 4000.',
      response.status,
      'API_UNREACHABLE',
    );
  }

  const payload = (await response.json()) as unknown;

  if (!response.ok) {
    const errPayload = payload as Partial<ApiErrorResponse>;
    throw new KofiApiError(
      errPayload.message ?? `Request failed with status ${response.status}.`,
      response.status,
      errPayload.error ?? 'API_ERROR',
      errPayload.details,
    );
  }

  return payload as T;
}

export async function fetchShopProfile(): Promise<ApiReadResult<ShopProfile>> {
  try {
    const data = await fetchJsonStrict<ShopProfile>('/api/shop');
    return { data, source: 'live' };
  } catch {
    return { data: FALLBACK_SHOP_PROFILE, source: 'fallback' };
  }
}

export interface MenuQueryParams {
  category?: MenuCategoryId | 'all';
  dietary?: DietaryTag[];
  featured?: boolean;
  search?: string;
}

function filterFallbackMenu(params?: MenuQueryParams): MenuResponse {
  let items = FALLBACK_MENU_ITEMS.filter((item) => item.available);

  if (params?.category && params.category !== 'all') {
    items = items.filter((item) => item.category === params.category);
  }

  if (params?.dietary && params.dietary.length > 0) {
    items = items.filter((item) =>
      params.dietary!.every((tag) => item.dietary.includes(tag)),
    );
  }

  if (params?.featured === true) {
    items = items
      .filter((item) => item.featured)
      .sort(
        (a, b) =>
          (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) -
          (b.featuredOrder ?? Number.MAX_SAFE_INTEGER),
      );
  }

  if (params?.search?.trim()) {
    const q = params.search.trim().toLowerCase();
    items = items.filter((item) =>
      [
        item.name,
        item.categoryLabel,
        item.description,
        item.origin ?? '',
        item.recipeNote ?? '',
        ...item.tastingNotes,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }

  return {
    items,
    total: items.length,
    categories: FALLBACK_CATEGORIES,
  };
}

export async function fetchMenu(
  params?: MenuQueryParams,
): Promise<ApiReadResult<MenuResponse>> {
  try {
    const searchParams = new URLSearchParams();
    if (params?.category && params.category !== 'all') {
      searchParams.set('category', params.category);
    }
    if (params?.dietary && params.dietary.length > 0) {
      searchParams.set('dietary', params.dietary.join(','));
    }
    if (params?.featured !== undefined) {
      searchParams.set('featured', String(params.featured));
    }
    if (params?.search?.trim()) {
      searchParams.set('search', params.search.trim());
    }

    const query = searchParams.toString();
    const data = await fetchJsonStrict<MenuResponse>(
      `/api/menu${query ? `?${query}` : ''}`,
    );
    return { data, source: 'live' };
  } catch {
    return { data: filterFallbackMenu(params), source: 'fallback' };
  }
}

export async function fetchCategories(): Promise<ApiReadResult<CategorySummary[]>> {
  try {
    const data = await fetchJsonStrict<CategorySummary[]>('/api/categories');
    return { data, source: 'live' };
  } catch {
    return { data: FALLBACK_CATEGORIES, source: 'fallback' };
  }
}

export async function fetchGallery(): Promise<ApiReadResult<GalleryItem[]>> {
  try {
    const data = await fetchJsonStrict<GalleryResponse>('/api/gallery');
    const sorted = [...data.items].sort((a, b) => a.order - b.order);
    return { data: sorted, source: 'live' };
  } catch {
    return {
      data: [...FALLBACK_GALLERY_ITEMS].sort((a, b) => a.order - b.order),
      source: 'fallback',
    };
  }
}

export async function submitOrder(payload: OrderRequest): Promise<OrderRecord> {
  try {
    const response = await fetchJsonStrict<{ order: OrderRecord }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.order;
  } catch (error) {
    if (error instanceof KofiApiError) {
      throw error;
    }
    throw new KofiApiError(
      'Unable to reach the KOFI order bar right now. Please make sure the backend API is running and try again.',
      0,
      'NETWORK_ERROR',
    );
  }
}

export async function submitInquiry(
  payload: InquiryPayload,
): Promise<InquiryRecord> {
  try {
    const response = await fetchJsonStrict<{ inquiry: InquiryRecord }>(
      '/api/inquiries',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
    return response.inquiry;
  } catch (error) {
    if (error instanceof KofiApiError) {
      throw error;
    }
    throw new KofiApiError(
      'Unable to reach the KOFI roastery dispatch server. Please ensure the backend API is running and try again.',
      0,
      'NETWORK_ERROR',
    );
  }
}
