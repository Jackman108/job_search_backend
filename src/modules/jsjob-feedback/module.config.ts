export const jsjobFeedbackConfig = { table: 'jsjob_feedbacks' as const };
export function validateJsJobFeedbackConfig(): void {}
export function jsjobFeedbackTableIdent(): string {
    return jsjobFeedbackConfig.table;
}
