/**
 * HH account restriction / soft-ban copy — stop all jobs when matched.
 * Cyrillic — avoid JS word-boundary `\b`.
 */
export function accountRestrictMatches(text: string): boolean {
    if (!text) return false;
    return (
        /аккаунт\s+(временно\s+)?(заблокирован|ограничен)/i.test(text) ||
        /доступ\s+(к\s+аккаунту\s+)?ограничен/i.test(text) ||
        /вы\s+временно\s+заблокированы/i.test(text) ||
        /подозрительн(ая|ую)\s+активност/i.test(text) ||
        /too\s+many\s+requests/i.test(text) ||
        /мы\s+ограничили\s+доступ/i.test(text)
    );
}

export class HhAccountRestrictedError extends Error {
    constructor(detail = 'HH account restricted') {
        super(detail);
        this.name = 'HhAccountRestrictedError';
    }
}
