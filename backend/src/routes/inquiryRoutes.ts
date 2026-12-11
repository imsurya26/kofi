import crypto from 'node:crypto';
import { Router } from 'express';
import type { RuntimeStore } from '../services/store.js';
import type {
  InquiryRecord,
  InquiryTopic,
  ValidationErrorDetail,
} from '../types/kofi.js';
import {
  isPlainObject,
  isValidEmail,
  readOptionalString,
  readRequiredString,
  sendApiError,
} from '../utils/validation.js';

const ALLOWED_TOPICS: ReadonlySet<InquiryTopic> = new Set<InquiryTopic>([
  'tasting-flight',
  'roast-club',
  'private-cupping',
  'feedback',
]);

function isValidPreferredDate(value: string): boolean {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
  }
  return !Number.isNaN(Date.parse(value));
}

function validateInquiryPayload(body: unknown):
  | {
      ok: true;
      data: {
        name: string;
        email: string;
        topic: InquiryTopic;
        preferredDate?: string;
        message: string;
      };
    }
  | { ok: false; errors: ValidationErrorDetail[] } {
  if (!isPlainObject(body)) {
    return {
      ok: false,
      errors: [{ field: 'body', message: 'Request body must be a JSON object.' }],
    };
  }

  const errors: ValidationErrorDetail[] = [];

  const name = readRequiredString(body.name, 'name', 2, 80, errors);
  const email = readRequiredString(body.email, 'email', 3, 120, errors);
  if (email && !isValidEmail(email)) {
    errors.push({
      field: 'email',
      message: 'email must be a valid email address.',
    });
  }

  const rawTopic = readRequiredString(body.topic, 'topic', 2, 40, errors);
  const topic = rawTopic as InquiryTopic;
  if (rawTopic && !ALLOWED_TOPICS.has(topic)) {
    errors.push({
      field: 'topic',
      message:
        'topic must be one of: tasting-flight, roast-club, private-cupping, feedback.',
    });
  }

  const preferredDate = readOptionalString(
    body.preferredDate,
    'preferredDate',
    40,
    errors,
  );
  if (preferredDate !== undefined && !isValidPreferredDate(preferredDate)) {
    errors.push({
      field: 'preferredDate',
      message: 'preferredDate must be a valid date (for example YYYY-MM-DD).',
    });
  }

  const message = readRequiredString(body.message, 'message', 5, 1500, errors);

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      name,
      email,
      topic,
      preferredDate,
      message,
    },
  };
}

export function createInquiryRoutes(store: RuntimeStore): Router {
  const router = Router();

  router.post('/inquiries', async (req, res) => {
    const validation = validateInquiryPayload(req.body);
    if (!validation.ok) {
      const summary = validation.errors.map((err) => err.message).join(' ');
      return sendApiError(
        res,
        400,
        'VALIDATION_ERROR',
        `Invalid inquiry request: ${summary}`,
        validation.errors,
      );
    }

    const { data } = validation;
    const inquiry: InquiryRecord = {
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email,
      topic: data.topic,
      message: data.message,
      status: 'received',
      createdAt: new Date().toISOString(),
    };
    if (data.preferredDate !== undefined) {
      inquiry.preferredDate = data.preferredDate;
    }

    await store.saveInquiry(inquiry);
    return res.status(201).json({ inquiry });
  });

  return router;
}
