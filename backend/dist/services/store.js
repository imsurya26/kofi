import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATA_DIR = path.resolve(MODULE_DIR, '../../data');
const STORE_FILENAME = 'runtime-store.json';
function emptyStore() {
    return {
        version: 1,
        orders: [],
        inquiries: [],
    };
}
function isNodeErrno(error, code) {
    return (typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === code);
}
async function renameWithWindowsRetry(source, destination) {
    const maxAttempts = 4;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
            await fs.rename(source, destination);
            return;
        }
        catch (error) {
            const transient = isNodeErrno(error, 'EPERM') || isNodeErrno(error, 'EBUSY');
            if (!transient || attempt === maxAttempts) {
                throw error;
            }
            await new Promise((resolve) => setTimeout(resolve, 15 * attempt));
        }
    }
}
function toOrderSummary(record) {
    const { customerEmail: _omitted, ...summary } = record;
    return summary;
}
export class RuntimeStore {
    filePath;
    queue = Promise.resolve();
    constructor(options) {
        if (options?.filePath) {
            this.filePath = path.resolve(options.filePath);
        }
        else {
            const resolvedDir = options?.dataDir ?? process.env.KOFI_DATA_DIR ?? DEFAULT_DATA_DIR;
            this.filePath = path.resolve(resolvedDir, STORE_FILENAME);
        }
    }
    getFilePath() {
        return this.filePath;
    }
    enqueue(operation) {
        const run = this.queue.then(operation, operation);
        this.queue = run.then(() => undefined, () => undefined);
        return run;
    }
    async readUnsafe() {
        try {
            const raw = await fs.readFile(this.filePath, 'utf8');
            if (!raw.trim()) {
                return emptyStore();
            }
            const parsed = JSON.parse(raw);
            return {
                version: typeof parsed.version === 'number' ? parsed.version : 1,
                orders: Array.isArray(parsed.orders) ? parsed.orders : [],
                inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
            };
        }
        catch (error) {
            if (isNodeErrno(error, 'ENOENT')) {
                return emptyStore();
            }
            throw error;
        }
    }
    async writeUnsafe(data) {
        const dir = path.dirname(this.filePath);
        await fs.mkdir(dir, { recursive: true });
        const tempPath = `${this.filePath}.${process.pid}.${Date.now()}.${Math.random()
            .toString(36)
            .slice(2, 8)}.tmp`;
        const payload = `${JSON.stringify(data, null, 2)}\n`;
        try {
            await fs.writeFile(tempPath, payload, 'utf8');
            await renameWithWindowsRetry(tempPath, this.filePath);
        }
        catch (error) {
            await fs.rm(tempPath, { force: true }).catch(() => undefined);
            throw error;
        }
    }
    async getRecentOrders(limit = 25) {
        return this.enqueue(async () => {
            const data = await this.readUnsafe();
            const clampedLimit = Math.max(1, Math.min(50, limit));
            return [...data.orders]
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                .slice(0, clampedLimit)
                .map(toOrderSummary);
        });
    }
    async saveOrder(buildOrder) {
        return this.enqueue(async () => {
            const data = await this.readUnsafe();
            const existingCodes = new Set(data.orders.map((order) => order.orderCode));
            const order = buildOrder(existingCodes);
            data.orders.push(order);
            await this.writeUnsafe(data);
            return order;
        });
    }
    async saveInquiry(inquiry) {
        return this.enqueue(async () => {
            const data = await this.readUnsafe();
            data.inquiries.push(inquiry);
            await this.writeUnsafe(data);
            return inquiry;
        });
    }
    async getInquiries() {
        return this.enqueue(async () => {
            const data = await this.readUnsafe();
            return [...data.inquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        });
    }
}
export function createStore(options) {
    return new RuntimeStore(options);
}
//# sourceMappingURL=store.js.map