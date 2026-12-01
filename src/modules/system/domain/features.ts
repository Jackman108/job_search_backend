/** Optional product surfaces. Core HH flow (vacancies, feedback, jobs, resume, profile, payments) is always on. */
export const OPTIONAL_FEATURES = [
    'superjob',
    'avito',
    'jsjob',
    'telegram',
    'tgOutreach',
    'learning',
    'crypto',
] as const;

export type OptionalFeature = (typeof OPTIONAL_FEATURES)[number];

export type FeatureFlags = Record<OptionalFeature, boolean>;

export const CONFIG_HTTP_PATH = '/config';

/**
 * Parse `FEATURES_ENABLED` (comma/space separated). Unset or empty → launch scope (all optional off).
 * `all` enables every optional feature; unknown tokens are ignored.
 */
export function parseFeatureFlags(raw: string | undefined): FeatureFlags {
    const tokens = new Set(
        (raw ?? '')
            .split(/[\s,]+/)
            .map((t) => t.trim())
            .filter(Boolean),
    );
    const all = tokens.has('all');
    return Object.fromEntries(OPTIONAL_FEATURES.map((f) => [f, all || tokens.has(f)])) as FeatureFlags;
}

let cached: FeatureFlags | null = null;

export function getFeatureFlags(): FeatureFlags {
    if (!cached) cached = parseFeatureFlags(process.env.FEATURES_ENABLED);
    return cached;
}

export function isFeatureEnabled(feature: OptionalFeature): boolean {
    return getFeatureFlags()[feature];
}
