import { listTgMessages } from '../infra/tgMessageRepo.js';
import { tgIngestConfig } from '../module.config.js';
import type { TgInboxRow } from '../domain/types.js';

export async function listTgInbox(limit?: number): Promise<TgInboxRow[]> {
    const capped = Math.min(Math.max(1, limit ?? tgIngestConfig.defaultListLimit), tgIngestConfig.maxListLimit);
    return listTgMessages(capped);
}
