import { Router } from 'express';
import { getCategorySummaries, MENU_ITEMS } from '../data/seed.js';
import { sendApiError } from '../utils/validation.js';
function readQueryParam(value) {
    if (typeof value === 'string') {
        const trimmed = value.trim();
        return trimmed.length > 0 ? trimmed : undefined;
    }
    if (Array.isArray(value) && typeof value[0] === 'string') {
        const trimmed = value[0].trim();
        return trimmed.length > 0 ? trimmed : undefined;
    }
    return undefined;
}
function readDietaryFilters(value) {
    const parts = [];
    if (typeof value === 'string') {
        parts.push(...value.split(','));
    }
    else if (Array.isArray(value)) {
        for (const entry of value) {
            if (typeof entry === 'string') {
                parts.push(...entry.split(','));
            }
        }
    }
    return parts
        .map((tag) => tag.trim().toLowerCase())
        .filter((tag) => tag.length > 0);
}
function matchesSearch(item, query) {
    const haystack = [
        item.name,
        item.slug,
        item.categoryLabel,
        item.description,
        item.origin ?? '',
        item.recipeNote ?? '',
        ...item.tastingNotes,
    ]
        .join(' ')
        .toLowerCase();
    return haystack.includes(query);
}
export function createMenuRoutes() {
    const router = Router();
    router.get('/categories', (_req, res) => {
        res.json(getCategorySummaries());
    });
    router.get('/menu', (req, res) => {
        const category = readQueryParam(req.query.category)?.toLowerCase();
        const featuredParam = readQueryParam(req.query.featured)?.toLowerCase();
        const search = readQueryParam(req.query.search)?.toLowerCase();
        const dietaryFilters = readDietaryFilters(req.query.dietary);
        let items = MENU_ITEMS.filter((item) => item.available);
        if (category && category !== 'all') {
            items = items.filter((item) => item.category === category);
        }
        if (dietaryFilters.length > 0) {
            items = items.filter((item) => dietaryFilters.every((tag) => item.dietary.some((itemTag) => itemTag.toLowerCase() === tag)));
        }
        if (featuredParam === 'true' || featuredParam === '1') {
            items = items
                .filter((item) => item.featured)
                .sort((a, b) => (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) -
                (b.featuredOrder ?? Number.MAX_SAFE_INTEGER));
        }
        else if (featuredParam === 'false' || featuredParam === '0') {
            items = items.filter((item) => !item.featured);
        }
        if (search) {
            items = items.filter((item) => matchesSearch(item, search));
        }
        res.json({
            items,
            total: items.length,
            categories: getCategorySummaries(),
        });
    });
    router.get('/menu/:slug', (req, res) => {
        const slug = req.params.slug?.trim().toLowerCase();
        if (!slug) {
            return sendApiError(res, 404, 'MENU_ITEM_NOT_FOUND', 'Menu item not found.');
        }
        const item = MENU_ITEMS.find((entry) => entry.slug.toLowerCase() === slug);
        if (!item) {
            return sendApiError(res, 404, 'MENU_ITEM_NOT_FOUND', `No menu item found for slug "${req.params.slug}".`);
        }
        return res.json(item);
    });
    return router;
}
//# sourceMappingURL=menuRoutes.js.map