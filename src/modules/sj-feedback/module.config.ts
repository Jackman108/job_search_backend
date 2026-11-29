/** SuperJob feedback contour. */
export const sjFeedbackConfig = {
    table: 'sj_feedbacks' as const,
};

export function validateSjFeedbackConfig(): void {
    // No required env for list.
}

export function sjFeedbackTableIdent(): string {
    return sjFeedbackConfig.table;
}
