import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pollOnce } from './pollBotApi.js';

describe('pollOnce', () => {
    it('normalizes channel_post updates', async () => {
        const fetchImpl = async () =>
            ({
                ok: true,
                json: async () => ({
                    ok: true,
                    result: [
                        {
                            update_id: 10,
                            channel_post: {
                                message_id: 42,
                                chat: { id: -1001, username: 'jobs_chan', type: 'channel' },
                                text: 'Corp — Dev\nhttps://hh.ru/vacancy/7',
                                date: 1_700_000_000,
                            },
                        },
                    ],
                }),
            }) as Response;

        const { rows, nextOffset } = await pollOnce({
            botToken: 'test-token',
            fetchImpl: fetchImpl as unknown as typeof fetch,
        });
        assert.equal(nextOffset, 11);
        assert.equal(rows.length, 1);
        assert.equal(rows[0].messageId, 42);
        assert.equal(rows[0].channelUsername, 'jobs_chan');
        assert.equal(rows[0].hhVacancyUrl, 'https://hh.ru/vacancy/7');
        assert.equal(rows[0].title, 'Dev');
    });
});
