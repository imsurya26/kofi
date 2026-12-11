import crypto from 'node:crypto';
import { Router } from 'express';
import { MENU_ITEMS } from '../data/seed.js';
import { isPlainObject, isValidEmail, readOptionalString, readRequiredString, sendApiError, } from '../utils/validation.js';
const TAX_RATE = 0.08;
const MAX_LINE_ITEMS = 30;
const MAX_ITEM_QUANTITY = 20;
const ORDER_CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const MENU_BY_ID = new Map(MENU_ITEMS.map((item) => [item.id, item]));
function generateOrderCode(existingCodes) {
    for (let attempt = 0; attempt < 50; attempt += 1) {
        let suffix = '';
        for (let i = 0; i < 4; i += 1) {
            const idx = crypto.randomInt(0, ORDER_CODE_ALPHABET.length);
            suffix += ORDER_CODE_ALPHABET[idx];
        }
        const candidate = `KOFI-${suffix}`;
        if (!existingCodes.has(candidate)) {
            return candidate;
        }
    }
    return `KOFI-${crypto.randomInt(1000, 10000)}`;
}
function validateAndPriceOrder(body) {
    if (!isPlainObject(body)) {
        return {
            ok: false,
            errors: [{ field: 'body', message: 'Request body must be a JSON object.' }],
        };
    }
    const errors = [];
    const customerName = readRequiredString(body.customerName, 'customerName', 2, 80, errors);
    const pickupWindow = readRequiredString(body.pickupWindow, 'pickupWindow', 2, 60, errors);
    const customerEmail = readOptionalString(body.customerEmail, 'customerEmail', 120, errors);
    if (customerEmail !== undefined && !isValidEmail(customerEmail)) {
        errors.push({
            field: 'customerEmail',
            message: 'customerEmail must be a valid email address.',
        });
    }
    const notes = readOptionalString(body.notes, 'notes', 300, errors);
    if (!Array.isArray(body.items) || body.items.length === 0) {
        errors.push({
            field: 'items',
            message: 'items must be a non-empty array of order items.',
        });
        return { ok: false, errors };
    }
    if (body.items.length > MAX_LINE_ITEMS) {
        errors.push({
            field: 'items',
            message: `An order may include at most ${MAX_LINE_ITEMS} line items.`,
        });
        return { ok: false, errors };
    }
    const lineItems = [];
    let subtotalCents = 0;
    for (let index = 0; index < body.items.length; index += 1) {
        const rawItem = body.items[index];
        const prefix = `items[${index}]`;
        if (!isPlainObject(rawItem)) {
            errors.push({ field: prefix, message: `${prefix} must be an object.` });
            continue;
        }
        const itemId = readRequiredString(rawItem.itemId, `${prefix}.itemId`, 1, 100, errors);
        const catalogItem = itemId ? MENU_BY_ID.get(itemId) : undefined;
        if (itemId && (!catalogItem || !catalogItem.available)) {
            errors.push({
                field: `${prefix}.itemId`,
                message: `Unknown or unavailable menu item "${itemId}".`,
            });
        }
        const quantityValue = rawItem.quantity;
        if (typeof quantityValue !== 'number' ||
            !Number.isInteger(quantityValue) ||
            quantityValue < 1 ||
            quantityValue > MAX_ITEM_QUANTITY) {
            errors.push({
                field: `${prefix}.quantity`,
                message: `quantity must be an integer between 1 and ${MAX_ITEM_QUANTITY}.`,
            });
        }
        const sizeLabelInput = readOptionalString(rawItem.sizeLabel, `${prefix}.sizeLabel`, 50, errors);
        const milkOptionInput = readOptionalString(rawItem.milkOption, `${prefix}.milkOption`, 40, errors);
        const itemNotes = readOptionalString(rawItem.notes, `${prefix}.notes`, 200, errors);
        if (!catalogItem || !catalogItem.available) {
            continue;
        }
        let resolvedSizeLabel;
        let sizeDelta = 0;
        if (sizeLabelInput !== undefined) {
            const matchedSize = catalogItem.sizes?.find((size) => size.label.toLowerCase() === sizeLabelInput.toLowerCase());
            if (!matchedSize) {
                const availableSizes = catalogItem.sizes?.map((s) => s.label) ?? [];
                errors.push({
                    field: `${prefix}.sizeLabel`,
                    message: availableSizes.length > 0
                        ? `Invalid size "${sizeLabelInput}" for ${catalogItem.name}. Available sizes: ${availableSizes.join(', ')}.`
                        : `${catalogItem.name} does not offer size selections.`,
                });
            }
            else {
                resolvedSizeLabel = matchedSize.label;
                sizeDelta = matchedSize.priceDelta;
            }
        }
        let resolvedMilkOption;
        if (milkOptionInput !== undefined) {
            if (!catalogItem.milkOptions || catalogItem.milkOptions.length === 0) {
                errors.push({
                    field: `${prefix}.milkOption`,
                    message: `milkOption is not supported for ${catalogItem.name}.`,
                });
            }
            else {
                const matchedMilk = catalogItem.milkOptions.find((option) => option.toLowerCase() === milkOptionInput.toLowerCase());
                resolvedMilkOption = matchedMilk ?? milkOptionInput;
            }
        }
        if (typeof quantityValue === 'number' &&
            Number.isInteger(quantityValue) &&
            quantityValue >= 1 &&
            quantityValue <= MAX_ITEM_QUANTITY) {
            const unitPriceCents = Math.round((catalogItem.price + sizeDelta) * 100);
            const lineTotalCents = unitPriceCents * quantityValue;
            subtotalCents += lineTotalCents;
            const lineItem = {
                itemId: catalogItem.id,
                slug: catalogItem.slug,
                name: catalogItem.name,
                quantity: quantityValue,
                unitPrice: unitPriceCents / 100,
                lineTotal: lineTotalCents / 100,
            };
            if (resolvedSizeLabel !== undefined) {
                lineItem.sizeLabel = resolvedSizeLabel;
            }
            if (resolvedMilkOption !== undefined) {
                lineItem.milkOption = resolvedMilkOption;
            }
            if (itemNotes !== undefined) {
                lineItem.notes = itemNotes;
            }
            lineItems.push(lineItem);
        }
    }
    if (errors.length > 0) {
        return { ok: false, errors };
    }
    const taxCents = Math.round(subtotalCents * TAX_RATE);
    const totalCents = subtotalCents + taxCents;
    return {
        ok: true,
        data: {
            customerName,
            customerEmail,
            pickupWindow,
            notes,
            lineItems,
            subtotal: subtotalCents / 100,
            tax: taxCents / 100,
            total: totalCents / 100,
        },
    };
}
export function createOrderRoutes(store) {
    const router = Router();
    router.get('/orders', async (req, res) => {
        const rawLimit = typeof req.query.limit === 'string' ? Number(req.query.limit) : 25;
        const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? rawLimit : 25;
        const orders = await store.getRecentOrders(limit);
        res.json({ orders });
    });
    router.post('/orders', async (req, res) => {
        const validation = validateAndPriceOrder(req.body);
        if (!validation.ok) {
            const summary = validation.errors.map((err) => err.message).join(' ');
            return sendApiError(res, 400, 'VALIDATION_ERROR', `Invalid order request: ${summary}`, validation.errors);
        }
        const { data } = validation;
        const order = await store.saveOrder((existingCodes) => {
            const record = {
                id: crypto.randomUUID(),
                orderCode: generateOrderCode(existingCodes),
                status: 'received',
                customerName: data.customerName,
                pickupWindow: data.pickupWindow,
                items: data.lineItems,
                subtotal: data.subtotal,
                taxRate: TAX_RATE,
                tax: data.tax,
                total: data.total,
                createdAt: new Date().toISOString(),
            };
            if (data.customerEmail !== undefined) {
                record.customerEmail = data.customerEmail;
            }
            if (data.notes !== undefined) {
                record.notes = data.notes;
            }
            return record;
        });
        return res.status(201).json({ order });
    });
    return router;
}
//# sourceMappingURL=orderRoutes.js.map