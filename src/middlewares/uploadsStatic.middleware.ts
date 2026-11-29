import type { NextFunction, Request, Response } from 'express';

/** Opaque avatar names only: UUID + raster ext (matches avatarUpload). */
const UPLOAD_FILE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpe?g|png|webp|gif)$/i;

/**
 * Gate /uploads before express.static — no directory index, no path tricks,
 * only UUID filenames. Public by design (img src); opacity is the access control.
 */
export function uploadsStaticGuard(req: Request, res: Response, next: NextFunction): void {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.sendStatus(405);
        return;
    }
    const raw = (req.path || '').replace(/^\/+/, '');
    if (!raw || raw.includes('..') || raw.includes('/') || raw.includes('\\') || !UPLOAD_FILE.test(raw)) {
        res.sendStatus(404);
        return;
    }
    next();
}

export function isAllowedUploadFileName(name: string): boolean {
    return UPLOAD_FILE.test(name);
}
