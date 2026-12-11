import { Router } from 'express';
import { GALLERY_ITEMS, SHOP_PROFILE } from '../data/seed.js';
export function createShopRoutes() {
    const router = Router();
    router.get('/shop', (_req, res) => {
        res.json(SHOP_PROFILE);
    });
    router.get('/gallery', (_req, res) => {
        const items = [...GALLERY_ITEMS].sort((a, b) => a.order - b.order);
        res.json({ items });
    });
    return router;
}
//# sourceMappingURL=shopRoutes.js.map