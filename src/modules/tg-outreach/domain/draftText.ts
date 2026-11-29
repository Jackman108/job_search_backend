/** Build subject/body for an outreach email draft (no SMTP). */
export function buildOutreachDraftText(input: {
    title?: string | null;
    company?: string | null;
    channelUsername?: string | null;
}): { subject: string; body: string } {
    const title = (input.title || '').trim();
    const company = (input.company || '').trim();
    const channel = (input.channelUsername || '').trim().replace(/^@/, '');
    const about = [company, title].filter(Boolean).join(' — ') || 'вакансии из Telegram';
    const subject = `Отклик: ${about}`.slice(0, 200);
    const source = channel ? ` (канал @${channel})` : '';
    const body = [
        'Здравствуйте!',
        '',
        `Пишу по поводу ${about}${source}.`,
        'Буду рад(а) обсудить сотрудничество и при необходимости прислать резюме.',
        '',
        'С уважением',
    ].join('\n');
    return { subject, body };
}
