import { scrapePublicChannel, type TmePost } from '@market-hunter/tg-ingest';

const URL_RE = /https?:\/\/[^\s<>"')\]]+/gi;

export type JsJobChannelRow = {
    id: string;
    title: string;
    url: string;
    company: string;
    postedAt: Date | null;
};

function firstHttpUrl(text: string): string | null {
    const m = text.match(URL_RE);
    if (!m?.length) return null;
    return m[0].replace(/[.,;:!?)]+$/, '');
}

function titleFromText(text: string, keyword: string): string {
    const line = text
        .split(/\n/)
        .map((s) => s.trim())
        .find((s) => s.length > 8 && !/^https?:/i.test(s));
    if (line) return line.slice(0, 240);
    return `${keyword} · JS Job channel`.slice(0, 240);
}

/** Map public TG posts → vacancy rows (keyword filter). */
export function postsToJsJobRows(posts: TmePost[], keyword: string, channel: string): JsJobChannelRow[] {
    const kw = keyword.toLowerCase();
    const out: JsJobChannelRow[] = [];
    for (const p of posts) {
        const text = (p.text || '').trim();
        if (!text) continue;
        if (kw && !text.toLowerCase().includes(kw)) continue;
        const url = firstHttpUrl(text) || `https://t.me/${channel}/${p.messageId}`;
        out.push({
            id: `jsjob-tg-${channel}-${p.messageId}`,
            title: titleFromText(text, keyword),
            url,
            company: `TG @${channel}`,
            postedAt: p.postedAt,
        });
    }
    return out;
}

export async function scrapeJsJobChannel(channel: string, lookbackDays: number): Promise<TmePost[]> {
    return scrapePublicChannel(channel, { lookbackDays });
}
