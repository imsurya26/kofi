export type MenuCategoryId =
  | 'espresso'
  | 'filter'
  | 'cold'
  | 'botanicals'
  | 'bakery'
  | 'pantry';

export type DietaryTag =
  | 'vegan'
  | 'dairy-free'
  | 'oat-friendly'
  | 'gluten-free'
  | 'caffeine-free'
  | 'nut-free';

export interface MenuSize {
  label: string;
  volume?: string;
  priceDelta: number;
}

export interface MenuRecipe {
  method: string;
  doseOrYield: string;
  temperature: string;
  duration: string;
  ingredients: string[];
  steps: string[];
}

export interface MenuItem {
  id: string;
  slug: string;
  name: string;
  category: MenuCategoryId;
  categoryLabel: string;
  description: string;
  price: number;
  currency: 'USD';
  image: string;
  alt: string;
  tastingNotes: string[];
  dietary: DietaryTag[];
  featured: boolean;
  featuredOrder?: number;
  recipeNote?: string;
  recipe?: MenuRecipe;
  origin?: string;
  caffeineLevel: 'none' | 'low' | 'medium' | 'high';
  sizes?: MenuSize[];
  milkOptions?: string[];
  available: boolean;
}

export interface CategorySummary {
  id: MenuCategoryId;
  label: string;
  description: string;
  count: number;
}

export interface GalleryItem {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  alt: string;
  image: string;
  tag: string;
}

export interface CraftMetric {
  label: string;
  value: number;
  unit: string;
  note?: string;
}

export interface StoryChapter {
  id: string;
  step: string;
  title: string;
  summary: string;
  detail: string;
  image: string;
  alt: string;
}

export interface ShopHoursEntry {
  days: string;
  hours: string;
}

export interface ShopProfile {
  name: string;
  tagline: string;
  subheadline: string;
  isSamplePlaceholder: true;
  placeholderNotice: string;
  address: string;
  hoursSummary: string;
  hours: ShopHoursEntry[];
  email: string;
  phone: string;
  heroImage: string;
  heroAlt: string;
  storyImage: string;
  storyAlt: string;
  pickupWindows: string[];
  craftMetrics: CraftMetric[];
  storyChapters: StoryChapter[];
}

export interface OrderItemPayload {
  itemId: string;
  quantity: number;
  sizeLabel?: string;
  milkOption?: string;
  notes?: string;
}

export type OrderItemInput = OrderItemPayload;

export interface OrderRequest {
  customerName: string;
  customerEmail?: string;
  pickupWindow: string;
  items: OrderItemPayload[];
  notes?: string;
}

export interface OrderLineItem {
  itemId: string;
  slug: string;
  name: string;
  quantity: number;
  sizeLabel?: string;
  milkOption?: string;
  notes?: string;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  status: 'received' | 'preparing' | 'ready';
  customerName: string;
  customerEmail?: string;
  pickupWindow: string;
  items: OrderLineItem[];
  notes?: string;
  subtotal: number;
  taxRate: number;
  tax: number;
  total: number;
  createdAt: string;
}

export type InquiryTopic =
  | 'tasting-flight'
  | 'roast-club'
  | 'private-cupping'
  | 'feedback';

export interface InquiryPayload {
  name: string;
  email: string;
  topic: InquiryTopic;
  preferredDate?: string;
  message: string;
}

export type InquiryRequest = InquiryPayload;

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  topic: InquiryTopic;
  preferredDate?: string;
  message: string;
  status: 'received';
  createdAt: string;
}

export interface ValidationErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  error: string;
  message: string;
  details?: ValidationErrorDetail[];
}

export interface MenuResponse {
  items: MenuItem[];
  total: number;
  categories: CategorySummary[];
}

export interface GalleryResponse {
  items: GalleryItem[];
}

export type DataSourceMode = 'live' | 'fallback';

export type ThemeMode = 'light' | 'dark';

export interface CartItem {
  key: string;
  menuItem: MenuItem;
  sizeLabel?: string;
  milkOption?: string;
  unitPrice: number;
  quantity: number;
}
