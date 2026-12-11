import cors from 'cors';
import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { MENU_ITEMS } from './data/seed.js';
import { createInquiryRoutes } from './routes/inquiryRoutes.js';
import { createMenuRoutes } from './routes/menuRoutes.js';
import { createOrderRoutes } from './routes/orderRoutes.js';
import { createShopRoutes } from './routes/shopRoutes.js';
import { createStore } from './services/store.js';
import { sendApiError } from './utils/validation.js';

export interface CreateAppOptions {
  dataDir?: string;
  storeFilePath?: string;
  corsOrigin?: string | string[] | boolean;
}

function resolveCorsOrigin(
  explicitOrigin: CreateAppOptions['corsOrigin'],
): string | string[] | boolean {
  if (explicitOrigin !== undefined) {
    return explicitOrigin;
  }
  const envOrigin = process.env.CORS_ORIGIN?.trim();
  if (!envOrigin) {
    return true;
  }
  const origins = envOrigin
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  return origins.length === 1 ? (origins[0] ?? true) : origins;
}

export function createApp(options?: CreateAppOptions): Express {
  const app = express();
  const store = createStore({
    dataDir: options?.dataDir,
    filePath: options?.storeFilePath,
  });

  app.disable('x-powered-by');
  app.use(cors({ origin: resolveCorsOrigin(options?.corsOrigin) }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'kofi-backend',
      timestamp: new Date().toISOString(),
      itemCount: MENU_ITEMS.length,
    });
  });

  app.use('/api', createShopRoutes());
  app.use('/api', createMenuRoutes());
  app.use('/api', createOrderRoutes(store));
  app.use('/api', createInquiryRoutes(store));

  app.use((_req, res) => {
    sendApiError(res, 404, 'NOT_FOUND', 'Endpoint not found.');
  });

  app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      if (
        err instanceof SyntaxError &&
        'status' in err &&
        (err as { status?: unknown }).status === 400
      ) {
        sendApiError(
          res,
          400,
          'INVALID_JSON',
          'Request body must be valid JSON.',
        );
        return;
      }

      if (
        typeof err === 'object' &&
        err !== null &&
        (('status' in err && (err as { status?: unknown }).status === 413) ||
          ('type' in err &&
            (err as { type?: unknown }).type === 'entity.too.large'))
      ) {
        sendApiError(
          res,
          413,
          'PAYLOAD_TOO_LARGE',
          'Request body exceeds the 100kb size limit.',
        );
        return;
      }

      console.error('Unhandled backend error:', err);
      sendApiError(
        res,
        500,
        'INTERNAL_ERROR',
        'An unexpected server error occurred.',
      );
    },
  );

  return app;
}
