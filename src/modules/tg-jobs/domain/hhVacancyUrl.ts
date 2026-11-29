const HH_VACANCY_RE = /^https?:\/\/(?:[\w.-]+\.)?hh\.ru\/vacancy\/\d+/i;

export function isHhVacancyUrl(url: string | null | undefined): boolean {
    return typeof url === 'string' && HH_VACANCY_RE.test(url.trim());
}

export function normalizeHhVacancyUrl(url: string): string {
    const trimmed = url.trim();
    const m = trimmed.match(HH_VACANCY_RE);
    return m ? m[0] : trimmed;
}
