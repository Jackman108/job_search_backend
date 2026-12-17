import { Page } from 'puppeteer';
import { getHhChatikOrigin } from '@market-hunter/hh-worker/config';
import type { ChatListMeta } from './getChatListMeta.js';

type ApiChatRow = {
    id?: string | number;
    negotiationId?: string | number;
    negotiation_id?: string | number;
    topicId?: string | number;
    display?: { title?: string; subtitle?: string };
    lastMessage?: { text?: string };
    messages?: { last?: { body?: { text?: { content?: string } }; text?: string } };
    resources?: { negotiations?: string | number | Array<string | number> };
};

type BrowserChatRow = {
    chatId: number;
    href: string;
    title_vacancy: string;
    title_company: string;
    statusRaw: string;
    previewText: string;
};

/**
 * Full chat list via Chatik JSON API (paginated). Complements DOM virtualization.
 * Status often missing here — caller merges with list DOM / negotiations page.
 *
 * Note: keep the page.evaluate callback free of named function/const bindings —
 * tsx keepNames injects `__name(...)` which breaks in the browser context.
 */
export async function fetchChatikChatsApi(page: Page, maxPages = 8): Promise<ChatListMeta[]> {
    const chatikOrigin = getHhChatikOrigin();
    const rows = await page
        .evaluate(
            async (pages, chatikBase) => {
                const collected: BrowserChatRow[] = [];

                for (let pageNum = 0; pageNum < pages; pageNum++) {
                    const urls = [
                        `${chatikBase}/chatik/api/chats?page=${pageNum}&per_page=20`,
                        `/chatik/api/chats?page=${pageNum}&per_page=20`,
                    ];
                    let data: Record<string, unknown> | null = null;
                    for (const url of urls) {
                        try {
                            const res = await fetch(url, {
                                credentials: 'include',
                                headers: { Accept: 'application/json' },
                            });
                            if (!res.ok) continue;
                            data = (await res.json()) as Record<string, unknown>;
                            break;
                        } catch {
                            /* try next url */
                        }
                    }
                    if (!data) break;

                    const chatsBlock = (data.chats || data) as Record<string, unknown>;
                    const items = (chatsBlock.items || chatsBlock.chats || data.items || []) as ApiChatRow[];
                    const resources = (data.resources || {}) as Record<string, unknown>;
                    if (!Array.isArray(items) || items.length === 0) break;

                    const vacancies = (resources?.vacancies || {}) as Record<
                        string,
                        { name?: string; id?: number | string }
                    >;
                    const employers = (resources?.employers || {}) as Record<string, { name?: string }>;
                    const negotiations = (resources?.negotiations || {}) as Record<
                        string,
                        { applicant_state?: { id?: string; name?: string }; state?: { id?: string; name?: string } }
                    >;

                    for (const item of items) {
                        const chatId = Number(item.id);
                        if (!Number.isFinite(chatId) || chatId <= 0) continue;

                        let title = item.display?.title || '';
                        let company = item.display?.subtitle || '';
                        let statusRaw = '';

                        // Bind negotiation state to THIS chat only.
                        // Scanning all resources.negotiations bled one status onto every row.
                        const negRefs: Array<string | number> = [];
                        if (item.negotiationId != null) negRefs.push(item.negotiationId);
                        if (item.negotiation_id != null) negRefs.push(item.negotiation_id);
                        if (item.topicId != null) negRefs.push(item.topicId);
                        const itemNeg = item.resources?.negotiations;
                        if (Array.isArray(itemNeg)) negRefs.push(...itemNeg);
                        else if (itemNeg != null) negRefs.push(itemNeg);
                        negRefs.push(chatId);

                        for (const ref of negRefs) {
                            const neg = negotiations[String(ref)];
                            if (!neg) continue;
                            const st = neg.applicant_state || neg.state;
                            if (!st) continue;
                            if (st.name) statusRaw = st.name;
                            if (st.id) {
                                if (/interview|invitation/i.test(st.id)) statusRaw = st.name || 'Собеседование';
                                if (/discard/i.test(st.id)) statusRaw = st.name || 'Отказ';
                                if (/response/i.test(st.id) && !statusRaw) statusRaw = st.name || 'Отклик на вакансию';
                            }
                            break;
                        }

                        for (const v of Object.values(vacancies)) {
                            if (v?.name && !title) title = v.name;
                        }
                        for (const e of Object.values(employers)) {
                            if (e?.name && !company) company = e.name;
                        }

                        const preview =
                            item.lastMessage?.text ||
                            item.messages?.last?.body?.text?.content ||
                            item.messages?.last?.text ||
                            '';

                        collected.push({
                            chatId,
                            href: `${chatikBase}/chat/${chatId}`,
                            title_vacancy: title,
                            title_company: company,
                            statusRaw,
                            previewText: String(preview).slice(0, 500),
                        });
                    }

                    const hasNext =
                        chatsBlock.has_next_page === true ||
                        (typeof chatsBlock.pages === 'number' && pageNum + 1 < Number(chatsBlock.pages));
                    if (!hasNext && items.length < 20) break;
                }

                return collected;
            },
            maxPages,
            chatikOrigin,
        )
        .catch((err) => {
            console.error('fetchChatikChatsApi failed:', err);
            return [] as ChatListMeta[];
        });

    return rows;
}
