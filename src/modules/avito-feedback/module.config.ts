export const avitoFeedbackConfig = { table: 'avito_feedbacks' as const };
export function validateAvitoFeedbackConfig(): void {}
export function avitoFeedbackTableIdent(): string {
    return avitoFeedbackConfig.table;
}
