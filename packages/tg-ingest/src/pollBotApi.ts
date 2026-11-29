import { normalizeTgText } from './normalize.js';

export type TgUpdateMessage = {
    message_id: number;
    chat?: { id?: number; username?: string; type?: string };
    text?: string;
    caption?: string;
    date?: number;
};

export type IngestRow = {
    channelUsername: string | null;
    channelId: number | null;
    messageId: number;
    text: string | null;
    title: string | null;
    company: string | null;
    urls: string[];
    hhVacancyUrl: string | null;
    primaryUrl: string | null;
    targetSite: string | null;
    createdAt: Date | null;
};

type BotGetUpdates = {
    ok: boolean;
    result?: Array<{ update_id: number; channel_post?: TgUpdateMessage; message?: TgUpdateMessage }>;
    description?: string;
};

/**
 * One Bot API getUpdates pass. Bot must be channel admin.
 * Returns normalized rows + next offset (max update_id + 1).
 */
export async function pollOnce(opts: {
    botToken: string;
    offset?: number;
    timeoutSec?: number;
    fetchImpl?: typeof fetch;
}): Promise<{ rows: IngestRow[]; nextOffset: number | undefined }> {
    const fetchFn = opts.fetchImpl || fetch;
    const params = new URLSearchParams({
        timeout: String(opts.timeoutSec ?? 0),
        allowed_updates: JSON.stringify(['channel_post', 'message']),
    });
    if (opts.offset != null) params.set('offset', String(opts.offset));

    const url = `https://api.telegram.org/bot${opts.botToken}/getUpdates?${params}`;
    let res: Response;
    try {
        res = await fetchFn(url);
    } catch (err) {
        const cause = err instanceof Error && 'cause' in err ? (err as Error & { cause?: Error }).cause : undefined;
        const detail = cause?.message || (err instanceof Error ? err.message : String(err));
        throw new Error(
            `Telegram getUpdates network error: ${detail}. Check VPN/firewall reachability to api.telegram.org:443.`,
        );
    }
    if (!res.ok) {
        throw new Error(`Telegram getUpdates HTTP ${res.status}`);
    }
    const body = (await res.json()) as BotGetUpdates;
    if (!body.ok) {
        throw new Error(body.description || 'Telegram getUpdates not ok');
    }

    const rows: IngestRow[] = [];
    let maxId: number | undefined = opts.offset;
    for (const u of body.result || []) {
        maxId = maxId == null ? u.update_id + 1 : Math.max(maxId, u.update_id + 1);
        const msg = u.channel_post || u.message;
        if (!msg) continue;
        const text = msg.text || msg.caption || null;
        const n = normalizeTgText(text);
        rows.push({
            channelUsername: msg.chat?.username || null,
            channelId: msg.chat?.id ?? null,
            messageId: msg.message_id,
            text,
            title: n.title,
            company: n.company,
            urls: n.urls,
            hhVacancyUrl: n.hhVacancyUrl,
            primaryUrl: n.primaryUrl,
            targetSite: n.targetSite,
            createdAt: msg.date ? new Date(msg.date * 1000) : null,
        });
    }
    return { rows, nextOffset: maxId };
}
