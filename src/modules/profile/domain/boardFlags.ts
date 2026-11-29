export type BoardFlagId = 'hh' | 'jsjob';

export type BoardFlags = {
    hh: boolean;
    jsjob: boolean;
};

export const DEFAULT_BOARD_FLAGS: BoardFlags = { hh: true, jsjob: false };

export function normalizeBoardFlags(raw: unknown): BoardFlags {
    const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
    return {
        hh: src.hh !== false,
        jsjob: src.jsjob === true,
    };
}

export function isBoardEnabled(flags: BoardFlags, id: BoardFlagId): boolean {
    return flags[id] === true;
}
