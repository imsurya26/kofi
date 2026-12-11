import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { ALLOWED_IMAGE_PATHS } from '../src/data/seed.js';
import type {
  ApiErrorResponse,
  CategorySummary,
  GalleryItem,
  InquiryRecord,
  MenuItem,
  OrderRecord,
  OrderSummary,
  ShopProfile,
} from '../src/types/kofi.js';

const ALLOWED_IMAGE_SET = new Set<string>(ALLOWED_IMAGE_PATHS);

const FETCH_BAD_PORTS = new Set([
  1719, 1720, 1723, 2049, 3659, 4045, 5060, 5061, 6000, 6566, 6665, 6666,
  6667, 6668, 6669, 6697, 10080,
]);

type HttpServer = ReturnType<ReturnType<typeof createApp>['listen']>;

async function startEphemeralServer(
  app: ReturnType<typeof createApp>,
): Promise<{ server: HttpServer; baseUrl: string }> {
  const rejectedServers: HttpServer[] = [];
  try {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const candidate = await new Promise<HttpServer>((resolve, reject) => {
        const s = app.listen(0, '127.0.0.1', () => resolve(s));
        s.once('error', reject);
      });
      const address = candidate.address() as AddressInfo | null;
      if (address && !FETCH_BAD_PORTS.has(address.port)) {
        return {
          server: candidate,
          baseUrl: `http://127.0.0.1:${address.port}`,
        };
      }
      rejectedServers.push(candidate);
    }
    throw new Error('Could not bind an ephemeral port outside Fetch badPorts.');
  } finally {
    await Promise.all(
      rejectedServers.map(
        (s) =>
          new Promise<void>((resolve) => {
            s.close(() => resolve());
          }),
      ),
    );
  }
}

async function requestJson<T>(
  baseUrl: string,
  endpoint: string,
  init?: RequestInit,
): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${endpoint}`, {
    ...init,
    headers: {
      'content-type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  const body = (await response.json()) as T;
  return { status: response.status, body };
}

describe('KOFI Backend API', () => {
  let tempDir: string;
  let baseUrl: string;
  let server: HttpServer;

  before(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'kofi-backend-test-'));
    const app = createApp({ dataDir: tempDir });
    const started = await startEphemeralServer(app);
    server = started.server;
    baseUrl = started.baseUrl;
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('GET /api/health returns service status and item count', async () => {
    const { status, body } = await requestJson<{
      ok: boolean;
      service: string;
      timestamp: string;
      itemCount: number;
    }>(baseUrl, '/api/health');

    assert.equal(status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.service, 'kofi-backend');
    assert.ok(Date.parse(body.timestamp) > 0);
    assert.ok(body.itemCount >= 24);
  });

  it('GET /api/shop returns editable placeholder details, craft metrics, and story chapters', async () => {
    const { status, body } = await requestJson<ShopProfile>(baseUrl, '/api/shop');

    assert.equal(status, 200);
    assert.equal(body.name, 'KOFI');
    assert.equal(body.isSamplePlaceholder, true);
    assert.match(body.address, /Editable Placeholder/i);
    assert.equal(body.email, 'hello@kofi-sample.example');
    assert.equal(body.craftMetrics.length, 4);
    assert.deepEqual(
      body.craftMetrics.map((m) => [m.label, m.value, m.unit]),
      [
        ['Brew Water', 93, '°C'],
        ['Drop Temp', 204, '°C'],
        ['Standard Dose', 18, 'g'],
        ['Pull Window', 28, 's'],
      ],
    );
    assert.equal(body.storyChapters.length, 4);
    assert.ok(ALLOWED_IMAGE_SET.has(body.heroImage));
    assert.ok(ALLOWED_IMAGE_SET.has(body.storyImage));
    for (const chapter of body.storyChapters) {
      assert.ok(ALLOWED_IMAGE_SET.has(chapter.image));
    }
  });

  it('GET /api/gallery returns 6 curated journey items with allowed local images', async () => {
    const { status, body } = await requestJson<{ items: GalleryItem[] }>(
      baseUrl,
      '/api/gallery',
    );

    assert.equal(status, 200);
    assert.equal(body.items.length, 6);
    const images = body.items.map((item) => item.image);
    assert.deepEqual(images, [
      '/images/journey-roasting.png',
      '/images/journey-pourover.png',
      '/images/journey-pastries.png',
      '/images/journey-coldbrew.png',
      '/images/journey-beans-bag.png',
      '/images/journey-cafe-table.png',
    ]);
    for (const item of body.items) {
      assert.ok(item.title.length > 0);
      assert.ok(item.subtitle.length > 0);
      assert.ok(item.alt.length > 0);
    }
  });

  it('GET /api/categories returns all 6 categories', async () => {
    const { status, body } = await requestJson<CategorySummary[]>(
      baseUrl,
      '/api/categories',
    );

    assert.equal(status, 200);
    assert.equal(body.length, 6);
    assert.deepEqual(
      body.map((c) => c.id),
      ['espresso', 'filter', 'cold', 'botanicals', 'bakery', 'pantry'],
    );
    const totalCount = body.reduce((sum, category) => sum + category.count, 0);
    assert.ok(totalCount >= 24);
  });

  it('GET /api/menu supports category, dietary, featured, and search filters', async () => {
    const allRes = await requestJson<{
      items: MenuItem[];
      total: number;
      categories: CategorySummary[];
    }>(baseUrl, '/api/menu');

    assert.equal(allRes.status, 200);
    assert.equal(allRes.body.items.length, allRes.body.total);
    assert.ok(allRes.body.total >= 24);
    assert.equal(allRes.body.categories.length, 6);

    const seenIds = new Set<string>();
    const seenSlugs = new Set<string>();
    for (const item of allRes.body.items) {
      assert.ok(!seenIds.has(item.id), `Duplicate id: ${item.id}`);
      assert.ok(!seenSlugs.has(item.slug), `Duplicate slug: ${item.slug}`);
      seenIds.add(item.id);
      seenSlugs.add(item.slug);
      assert.ok(
        ALLOWED_IMAGE_SET.has(item.image),
        `Invalid image path ${item.image} for ${item.name}`,
      );
      assert.ok(item.recipeNote && item.recipeNote.length > 0, `Missing recipeNote for ${item.name}`);
      assert.ok(item.recipe, `Missing structured recipe for ${item.name}`);
      assert.ok(item.recipe.method.length > 0);
      assert.ok(item.recipe.doseOrYield.length > 0);
      assert.ok(item.recipe.temperature.length > 0);
      assert.ok(item.recipe.duration.length > 0);
      assert.ok(item.recipe.ingredients.length >= 2);
      assert.ok(item.recipe.steps.length >= 2);
    }

    const espressoRes = await requestJson<{
      items: MenuItem[];
      total: number;
      categories: CategorySummary[];
    }>(baseUrl, '/api/menu?category=espresso');
    assert.equal(espressoRes.status, 200);
    assert.ok(espressoRes.body.total >= 4);
    assert.ok(
      espressoRes.body.items.every((item) => item.category === 'espresso'),
    );
    assert.equal(espressoRes.body.categories.length, 6);

    const veganRes = await requestJson<{ items: MenuItem[]; total: number }>(
      baseUrl,
      '/api/menu?dietary=vegan,gluten-free',
    );
    assert.equal(veganRes.status, 200);
    assert.ok(veganRes.body.total > 0);
    assert.ok(
      veganRes.body.items.every(
        (item) =>
          item.dietary.includes('vegan') && item.dietary.includes('gluten-free'),
      ),
    );

    const featuredRes = await requestJson<{ items: MenuItem[]; total: number }>(
      baseUrl,
      '/api/menu?featured=true',
    );
    assert.equal(featuredRes.status, 200);
    assert.ok(featuredRes.body.total >= 2);
    assert.equal(featuredRes.body.items[0]?.slug, 'yuzu-espresso-tonic');
    assert.equal(featuredRes.body.items[1]?.slug, 'kofi-velvet-cortado');
    assert.ok(featuredRes.body.items[0]?.recipeNote);
    assert.ok(featuredRes.body.items[0]?.origin);

    const searchRes = await requestJson<{ items: MenuItem[]; total: number }>(
      baseUrl,
      '/api/menu?search=cardamom',
    );
    assert.equal(searchRes.status, 200);
    assert.ok(
      searchRes.body.items.some((item) => item.slug === 'cardamom-honey-latte'),
    );
    assert.ok(
      searchRes.body.items.some((item) => item.slug === 'swirling-cardamom-knot'),
    );
  });

  it('GET /api/menu/:slug returns single item or 404', async () => {
    const found = await requestJson<MenuItem>(
      baseUrl,
      '/api/menu/kofi-velvet-cortado',
    );
    assert.equal(found.status, 200);
    assert.equal(found.body.name, 'KOFI Velvet Cortado');

    const missing = await requestJson<ApiErrorResponse>(
      baseUrl,
      '/api/menu/non-existent-drink',
    );
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error, 'MENU_ITEM_NOT_FOUND');
  });

  it('POST /api/orders computes pricing server-side, generates KOFI code, and persists to GET /api/orders', async () => {
    const payload = {
      customerName: 'Maya Lin',
      customerEmail: 'maya@example.com',
      pickupWindow: 'In 30 minutes',
      notes: 'Extra napkins please',
      items: [
        {
          itemId: 'cold-yuzu-espresso-tonic',
          quantity: 2,
          sizeLabel: '14 oz',
        },
        {
          itemId: 'espresso-velvet-cortado',
          quantity: 1,
          sizeLabel: 'Double (6 oz)',
          milkOption: 'oat milk',
        },
      ],
    };

    const created = await requestJson<{ order: OrderRecord }>(
      baseUrl,
      '/api/orders',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );

    assert.equal(created.status, 201);
    const { order } = created.body;
    assert.match(order.orderCode, /^KOFI-[A-Z0-9]{4}$/);
    assert.equal(order.status, 'received');
    assert.equal(order.customerName, 'Maya Lin');
    assert.equal(order.items.length, 2);
    // Yuzu 14 oz = 6.25 + 1.00 = 7.25 * 2 = 14.50; Cortado Double = 4.75 + 0.75 = 5.50
    // Subtotal = 20.00; Tax (8%) = 1.60; Total = 21.60
    assert.equal(order.items[0]?.unitPrice, 7.25);
    assert.equal(order.items[0]?.lineTotal, 14.5);
    assert.equal(order.items[1]?.milkOption, 'Oat Milk');
    assert.equal(order.items[1]?.unitPrice, 5.5);
    assert.equal(order.subtotal, 20);
    assert.equal(order.tax, 1.6);
    assert.equal(order.total, 21.6);

    const listRes = await requestJson<{ orders: OrderSummary[] }>(
      baseUrl,
      '/api/orders',
    );
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.orders.length >= 1);
    const recent = listRes.body.orders[0];
    assert.equal(recent?.orderCode, order.orderCode);
    assert.equal('customerEmail' in (recent as Record<string, unknown>), false);
  });

  it('POST /api/orders handles concurrent requests safely without data loss', async () => {
    const requests = Array.from({ length: 5 }, (_, idx) =>
      requestJson<{ order: OrderRecord }>(baseUrl, '/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customerName: `Guest ${idx + 1}`,
          pickupWindow: 'ASAP (10–15 min)',
          items: [{ itemId: 'espresso-double-ristretto', quantity: 1 }],
        }),
      }),
    );

    const responses = await Promise.all(requests);
    const codes = new Set<string>();
    for (const res of responses) {
      assert.equal(res.status, 201);
      codes.add(res.body.order.orderCode);
    }
    assert.equal(codes.size, 5);

    const listRes = await requestJson<{ orders: OrderSummary[] }>(
      baseUrl,
      '/api/orders',
    );
    for (const code of codes) {
      assert.ok(listRes.body.orders.some((o) => o.orderCode === code));
    }
  });

  it('POST /api/orders rejects invalid payloads with structured 400 errors', async () => {
    const cases: Array<{ name: string; body: unknown; expectedField: string }> = [
      {
        name: 'short customerName',
        body: {
          customerName: 'J',
          pickupWindow: 'ASAP',
          items: [{ itemId: 'espresso-double-ristretto', quantity: 1 }],
        },
        expectedField: 'customerName',
      },
      {
        name: 'empty items',
        body: {
          customerName: 'Jordan',
          pickupWindow: 'ASAP',
          items: [],
        },
        expectedField: 'items',
      },
      {
        name: 'unknown itemId',
        body: {
          customerName: 'Jordan',
          pickupWindow: 'ASAP',
          items: [{ itemId: 'does-not-exist', quantity: 1 }],
        },
        expectedField: 'items[0].itemId',
      },
      {
        name: 'invalid quantity > 20',
        body: {
          customerName: 'Jordan',
          pickupWindow: 'ASAP',
          items: [{ itemId: 'espresso-double-ristretto', quantity: 25 }],
        },
        expectedField: 'items[0].quantity',
      },
      {
        name: 'invalid sizeLabel',
        body: {
          customerName: 'Jordan',
          pickupWindow: 'ASAP',
          items: [
            {
              itemId: 'espresso-velvet-cortado',
              quantity: 1,
              sizeLabel: 'Mega Bucket',
            },
          ],
        },
        expectedField: 'items[0].sizeLabel',
      },
      {
        name: 'milkOption on bakery item',
        body: {
          customerName: 'Jordan',
          pickupWindow: 'ASAP',
          items: [
            {
              itemId: 'bakery-swirling-cardamom-knot',
              quantity: 1,
              milkOption: 'Oat Milk',
            },
          ],
        },
        expectedField: 'items[0].milkOption',
      },
    ];

    for (const testCase of cases) {
      const res = await requestJson<ApiErrorResponse>(baseUrl, '/api/orders', {
        method: 'POST',
        body: JSON.stringify(testCase.body),
      });
      assert.equal(res.status, 400, testCase.name);
      assert.equal(res.body.error, 'VALIDATION_ERROR', testCase.name);
      assert.ok(res.body.message.length > 0, testCase.name);
      assert.ok(
        res.body.details?.some((d) => d.field === testCase.expectedField),
        `${testCase.name} missing detail for ${testCase.expectedField}`,
      );
    }
  });

  it('POST /api/inquiries validates, saves, and rejects invalid payloads with 400', async () => {
    const validRes = await requestJson<{ inquiry: InquiryRecord }>(
      baseUrl,
      '/api/inquiries',
      {
        method: 'POST',
        body: JSON.stringify({
          name: 'Samira Patel',
          email: 'samira@example.com',
          topic: 'tasting-flight',
          preferredDate: '2026-12-20',
          message: 'Booking two seats for the Saturday morning tasting flight.',
        }),
      },
    );

    assert.equal(validRes.status, 201);
    assert.equal(validRes.body.inquiry.topic, 'tasting-flight');
    assert.equal(validRes.body.inquiry.preferredDate, '2026-12-20');
    assert.equal(validRes.body.inquiry.status, 'received');

    const storedRaw = await fs.readFile(
      path.join(tempDir, 'runtime-store.json'),
      'utf8',
    );
    const stored = JSON.parse(storedRaw) as { inquiries: InquiryRecord[] };
    assert.ok(
      stored.inquiries.some((entry) => entry.id === validRes.body.inquiry.id),
    );

    const invalidRes = await requestJson<ApiErrorResponse>(
      baseUrl,
      '/api/inquiries',
      {
        method: 'POST',
        body: JSON.stringify({
          name: 'Sam',
          email: 'not-an-email',
          topic: 'unknown-topic',
          preferredDate: '2026-02-30',
          message: 'hi',
        }),
      },
    );

    assert.equal(invalidRes.status, 400);
    assert.equal(invalidRes.body.error, 'VALIDATION_ERROR');
    assert.ok((invalidRes.body.details?.length ?? 0) >= 4);
  });

  it('handles malformed JSON with 400 and unknown routes with 404', async () => {
    const badJsonRes = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{"customerName": ',
    });
    assert.equal(badJsonRes.status, 400);
    const badJsonBody = (await badJsonRes.json()) as ApiErrorResponse;
    assert.equal(badJsonBody.error, 'INVALID_JSON');

    const notFound = await requestJson<ApiErrorResponse>(
      baseUrl,
      '/api/unknown-endpoint',
    );
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.error, 'NOT_FOUND');

    const oversized = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Oversized Test',
        pickupWindow: 'In 30 minutes',
        notes: 'x'.repeat(120 * 1024),
        items: [{ itemId: 'espresso-double-ristretto', quantity: 1 }],
      }),
    });
    assert.equal(oversized.status, 413);
    const oversizedBody = (await oversized.json()) as ApiErrorResponse;
    assert.equal(oversizedBody.error, 'PAYLOAD_TOO_LARGE');
  });

  it('respects KOFI_DATA_DIR environment variable when no options are passed', async () => {
    const envDir = await fs.mkdtemp(path.join(os.tmpdir(), 'kofi-env-test-'));
    const previousEnv = process.env.KOFI_DATA_DIR;
    process.env.KOFI_DATA_DIR = envDir;

    const envApp = createApp();
    let envServer: HttpServer | undefined;

    try {
      const started = await startEphemeralServer(envApp);
      envServer = started.server;
      const envUrl = started.baseUrl;

      const created = await requestJson<{ order: OrderRecord }>(
        envUrl,
        '/api/orders',
        {
          method: 'POST',
          body: JSON.stringify({
            customerName: 'Env Test',
            pickupWindow: 'In 30 minutes',
            items: [{ itemId: 'filter-house-batch-brew', quantity: 1 }],
          }),
        },
      );
      assert.equal(created.status, 201);

      const storeExists = await fs
        .stat(path.join(envDir, 'runtime-store.json'))
        .then(() => true)
        .catch(() => false);
      assert.equal(storeExists, true);
    } finally {
      if (previousEnv === undefined) {
        delete process.env.KOFI_DATA_DIR;
      } else {
        process.env.KOFI_DATA_DIR = previousEnv;
      }
      if (envServer) {
        await new Promise<void>((resolve, reject) => {
          envServer!.close((err) => (err ? reject(err) : resolve()));
        });
      }
      await fs.rm(envDir, { recursive: true, force: true });
    }
  });
});
