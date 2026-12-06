/**
 * Site / API hosts for HH family (hh.ru · rabota.by).
 * Page URLs follow HH_ORIGIN; API/chatik stay on hh.ru hosts unless overridden
 * (BY brand often still uses api.hh.ru / chatik.hh.ru).
 */

function stripTrailingSlash(url: string): string {
    return url.replace(/\/+$/, '');
}

export function getHhOrigin(env: NodeJS.ProcessEnv = process.env): string {
    const raw = (env.HH_ORIGIN || 'https://hh.ru').trim();
    return stripTrailingSlash(raw || 'https://hh.ru');
}

export function getHhApiOrigin(env: NodeJS.ProcessEnv = process.env): string {
    const override = (env.HH_API_ORIGIN || '').trim();
    if (override) return stripTrailingSlash(override);
    return 'https://api.hh.ru';
}

export function getHhChatikOrigin(env: NodeJS.ProcessEnv = process.env): string {
    const override = (env.HH_CHATIK_ORIGIN || '').trim();
    if (override) return stripTrailingSlash(override);
    return 'https://chatik.hh.ru';
}

export function hhLoginUrl(env?: NodeJS.ProcessEnv): string {
    return `${getHhOrigin(env)}/account/login`;
}

export function hhResumesUrl(env?: NodeJS.ProcessEnv): string {
    return `${getHhOrigin(env)}/applicant/resumes`;
}

export function hhNegotiationsUrls(env?: NodeJS.ProcessEnv): string[] {
    const origin = getHhOrigin(env);
    return [
        `${origin}/applicant/negotiations?state=INTERVIEW`,
        `${origin}/applicant/negotiations?status=interview`,
        `${origin}/applicant/negotiations?status=invitations`,
        `${origin}/applicant/negotiations?state=INVITATION`,
    ];
}

export function hhChatikHomeUrl(env?: NodeJS.ProcessEnv): string {
    return `${getHhChatikOrigin(env)}/?hhtmSource=chat_page&hhtmFrom=chat`;
}
