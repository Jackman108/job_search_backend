import nodemailer from 'nodemailer';

export type SmtpConfig = {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
    from: string;
};

export function readSmtpConfig(env: NodeJS.ProcessEnv = process.env): SmtpConfig | null {
    const host = (env.SMTP_HOST || '').trim();
    const user = (env.SMTP_USER || '').trim();
    const pass = (env.SMTP_PASS || '').trim();
    const from = (env.SMTP_FROM || user).trim();
    if (!host || !user || !pass || !from) return null;
    const port = Number(env.SMTP_PORT || 587);
    const secure = String(env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;
    return {
        host,
        port: Number.isFinite(port) && port > 0 ? port : 587,
        secure,
        user,
        pass,
        from,
    };
}

export async function sendSmtpMail(
    cfg: SmtpConfig,
    mail: { to: string; subject: string; text: string },
): Promise<void> {
    const transport = nodemailer.createTransport({
        host: cfg.host,
        port: cfg.port,
        secure: cfg.secure,
        auth: { user: cfg.user, pass: cfg.pass },
    });
    await transport.sendMail({
        from: cfg.from,
        to: mail.to,
        subject: mail.subject,
        text: mail.text,
    });
}
