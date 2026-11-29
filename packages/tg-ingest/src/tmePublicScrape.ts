/**
 * Public channel preview scrape: https://t.me/s/{username}
 * No bot admin / no MTProto — fits open-channel product SoT.
 */

export type TmePost = {
    messageId: number;
    text: string;
    postedAt: Date | null;
};

function sleep(ms: number): Promise<void> {
    return new Promise((r) => setTimeout(r, ms));
}

function parseMessageId(block: string): number | null {
    const m = block.match(/data-post="[^"]+\/(\d+)"/i) || block.match(/\/s\/[\w]+\/(\d+)/i);
    if (!m) return null;
    const n = Number(m[1]);
    return Number.isFinite(n) ? n : null;
}

function parseDatetime(block: string): Date | null {
    const m = block.match(/datetime="([^"]+)"/i);
    if (!m) return null;
    const d = new Date(m[1]);
    return Number.isNaN(d.getTime()) ? null : d;
}

function stripHtml(html: string): string {
    return html
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
        .trim();
}

/** Parse t.me/s HTML into posts (best-effort; markup drifts). */
export function parseTmeHtml(html: string): TmePost[] {
    // Do not match tgme_widget_message_text / _user / _photo — only the root widget class.
    const parts = html.split(/class="tgme_widget_message(?:\s[^"]*)?"/i).slice(1);
    const out: TmePost[] = [];
    for (const part of parts) {
        const id = parseMessageId(part);
        if (id == null) continue;
        const textMatch = part.match(/class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
        const text = textMatch ? stripHtml(textMatch[1]) : '';
        if (!text.trim()) continue;
        out.push({ messageId: id, text, postedAt: parseDatetime(part) });
    }
    return out;
}

export async function scrapePublicChannel(
    username: string,
    opts?: { fetchImpl?: typeof fetch; lookbackDays?: number; jitterMs?: number },
): Promise<TmePost[]> {
    const user = username.replace(/^@/, '').trim();
    if (!user) return [];
    const lookbackDays = opts?.lookbackDays ?? 7;
    const fetchFn = opts?.fetchImpl || fetch;
    const jitter = opts?.jitterMs ?? 400 + Math.floor(Math.random() * 600);
    await sleep(jitter);

    const url = `https://t.me/s/${encodeURIComponent(user)}`;
    const res = await fetchFn(url, {
        headers: {
            'User-Agent': 'MarketHunterTgIngest/1.0 (+local; public preview)',
            Accept: 'text/html',
        },
    });
    if (!res.ok) {
        throw new Error(`t.me/s/${user} HTTP ${res.status}`);
    }
    const html = await res.text();
    const posts = parseTmeHtml(html);
    const cutoff = Date.now() - lookbackDays * 24 * 60 * 60 * 1000;
    return posts.filter((p) => !p.postedAt || p.postedAt.getTime() >= cutoff);
}
