export type TgInboxRow = {
    id: string;
    sourceId: number;
    channelUsername: string | null;
    messageId: string;
    title: string | null;
    company: string | null;
    hhVacancyUrl: string | null;
    urls: string[];
    ingestedAt: string;
};
