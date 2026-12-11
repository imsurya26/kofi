import { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { StaggeredMenu } from '@/components/effects/StaggeredMenu.jsx';
import { KOFIWordmark } from '@/components/KOFIWordmark';
import { OrderDrawer } from '@/components/OrderDrawer';
import { ThemeToggle } from '@/components/ThemeToggle';
import { FeaturedSection } from '@/components/sections/FeaturedSection';
import { HeroSection } from '@/components/sections/HeroSection';
import { JourneySection } from '@/components/sections/JourneySection';
import { MenuSection } from '@/components/sections/MenuSection';
import { RoasteryMarquee } from '@/components/sections/RoasteryMarquee';
import { StorySection } from '@/components/sections/StorySection';
import { VisitFooterSection } from '@/components/sections/VisitFooterSection';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/ThemeContext';
import {
  FALLBACK_CATEGORIES,
  FALLBACK_GALLERY_ITEMS,
  FALLBACK_MENU_ITEMS,
  FALLBACK_SHOP_PROFILE,
} from '@/data/fallbackData';
import {
  fetchCategories,
  fetchGallery,
  fetchMenu,
  fetchShopProfile,
} from '@/lib/api';
import type {
  CategorySummary,
  DataSourceMode,
  GalleryItem,
  MenuItem,
  ShopProfile,
} from '@/types/kofi';

const NAVIGATION_ITEMS = [
  { label: 'Home', ariaLabel: 'Go to top hero section', link: '#hero' },
  { label: 'Featured', ariaLabel: 'Explore signature drinks', link: '#featured' },
  { label: 'Menu', ariaLabel: 'Browse the full KOFI menu', link: '#menu' },
  { label: 'Story', ariaLabel: 'Read craft and roasting telemetry', link: '#story' },
  { label: 'Journey', ariaLabel: 'View the coffee journey gallery', link: '#journey' },
  { label: 'Visit', ariaLabel: 'View bar hours, location, and inquiries', link: '#visit' },
];

const SOCIAL_ITEMS = [
  { label: 'Instagram', link: '#visit' },
  { label: 'Journal', link: '#story' },
  { label: 'Roast Log', link: '#journey' },
];

export function App() {
  const { isDark } = useTheme();
  const { itemCount, openDrawer, lastAddedAnnouncement } = useCart();

  const [shop, setShop] = useState<ShopProfile>(FALLBACK_SHOP_PROFILE);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(FALLBACK_MENU_ITEMS);
  const [categories, setCategories] =
    useState<CategorySummary[]>(FALLBACK_CATEGORIES);
  const [galleryItems, setGalleryItems] =
    useState<GalleryItem[]>(FALLBACK_GALLERY_ITEMS);
  const [dataSource, setDataSource] = useState<DataSourceMode>('live');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadStorefront() {
      const [shopResult, menuResult, categoriesResult, galleryResult] =
        await Promise.all([
          fetchShopProfile(),
          fetchMenu(),
          fetchCategories(),
          fetchGallery(),
        ]);

      if (cancelled) return;

      setShop(shopResult.data);
      setMenuItems(menuResult.data.items);
      setCategories(categoriesResult.data);
      setGalleryItems(galleryResult.data);

      const usedFallback =
        shopResult.source === 'fallback' ||
        menuResult.source === 'fallback' ||
        categoriesResult.source === 'fallback' ||
        galleryResult.source === 'fallback';

      setDataSource(usedFallback ? 'fallback' : 'live');
      setLoading(false);
    }

    void loadStorefront();

    return () => {
      cancelled = true;
    };
  }, []);

  const menuPalette = isDark
    ? {
        menuButtonColor: '#f4ece1',
        openMenuButtonColor: '#f4ece1',
        panelBg: '#1b1410',
        panelTextColor: '#f4ece1',
        socialTextColor: '#c5b5a4',
        colors: ['#1b1410', '#231a15'],
        accentColor: '#d69b63',
      }
    : {
        menuButtonColor: '#1c1510',
        openMenuButtonColor: '#1c1510',
        panelBg: '#fbf8f2',
        panelTextColor: '#1c1510',
        socialTextColor: '#594a3f',
        colors: ['#ede4d6', '#e4d6c2'],
        accentColor: '#925024',
      };

  return (
    <div className="min-h-screen bg-[var(--kofi-bg)] text-[var(--kofi-ink)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-[var(--kofi-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--kofi-accent-contrast)]"
      >
        Skip to main content
      </a>

      {/* Accessible screen-reader live announcer for tray updates */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {lastAddedAnnouncement}
      </div>

      <StaggeredMenu
        isFixed={true}
        position="right"
        items={NAVIGATION_ITEMS}
        socialItems={SOCIAL_ITEMS}
        displaySocials={true}
        displayItemNumbering={true}
        changeMenuColorOnOpen={true}
        closeOnClickAway={true}
        menuButtonColor={menuPalette.menuButtonColor}
        openMenuButtonColor={menuPalette.openMenuButtonColor}
        panelBg={menuPalette.panelBg}
        panelTextColor={menuPalette.panelTextColor}
        socialTextColor={menuPalette.socialTextColor}
        colors={menuPalette.colors}
        accentColor={menuPalette.accentColor}
        logoContent={
          <a
            href="#hero"
            aria-label="KOFI home"
            className="inline-flex items-center rounded-md py-1"
          >
            <KOFIWordmark />
          </a>
        }
        headerRight={
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <ThemeToggle className="shrink-0 whitespace-nowrap px-2.5 sm:px-3.5" />
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Open pickup order tray (${itemCount} items)`}
              className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--kofi-border-strong)] bg-[var(--kofi-surface-elevated)] px-2.5 py-2 text-xs font-semibold tracking-wide text-[var(--kofi-ink)] transition-colors duration-200 hover:border-[var(--kofi-accent)] hover:text-[var(--kofi-accent)] sm:gap-2 sm:px-3.5 cursor-pointer"
            >
              <ShoppingBag
                className="h-3.5 w-3.5 shrink-0 text-[var(--kofi-accent)]"
                aria-hidden="true"
              />
              <span>Tray ({itemCount})</span>
            </button>
          </div>
        }
      />

      <main id="main-content">
        <HeroSection shop={shop} dataSource={dataSource} />
        <RoasteryMarquee />
        <FeaturedSection items={menuItems} />
        <MenuSection items={menuItems} categories={categories} loading={loading} />
        <StorySection shop={shop} />
        <JourneySection items={galleryItems} />
      </main>

      <VisitFooterSection shop={shop} dataSource={dataSource} />

      <OrderDrawer pickupWindows={shop.pickupWindows} />
    </div>
  );
}

export default App;
