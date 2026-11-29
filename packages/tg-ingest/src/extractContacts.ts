const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
/** RU/intl phones — loose; normalize digits later */
const PHONE_RE = /(?:\+?7|8)[\s-]?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}|\+\d{10,15}/g;

export function extractEmails(text: string | null | undefined): string[] {
    if (!text) return [];
    const found = text.match(EMAIL_RE) || [];
    return [...new Set(found.map((e) => e.toLowerCase()))];
}

export function extractPhones(text: string | null | undefined): string[] {
    if (!text) return [];
    const found = text.match(PHONE_RE) || [];
    const norm = found.map((p) => p.replace(/[^\d+]/g, '')).filter((p) => p.length >= 10);
    return [...new Set(norm)];
}

export function pickPrimaryEmail(text: string | null | undefined): string | null {
    return extractEmails(text)[0] || null;
}

export function pickPrimaryPhone(text: string | null | undefined): string | null {
    return extractPhones(text)[0] || null;
}
