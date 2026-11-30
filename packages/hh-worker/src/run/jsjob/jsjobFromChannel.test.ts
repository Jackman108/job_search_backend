import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { postsToJsJobRows } from './jsjobFromChannel.js';

describe('postsToJsJobRows', () => {
    it('filters by keyword and extracts url', () => {
        const rows = postsToJsJobRows(
            [
                {
                    messageId: 10,
                    text: 'React middle\nhttps://hh.ru/vacancy/123\nremote',
                    postedAt: new Date('2026-11-01T00:00:00Z'),
                },
                { messageId: 11, text: 'Python only', postedAt: null },
            ],
            'react',
            'jsjobru',
        );
        assert.equal(rows.length, 1);
        assert.equal(rows[0].id, 'jsjob-tg-jsjobru-10');
        assert.ok(rows[0].url.includes('hh.ru/vacancy/123'));
        assert.match(rows[0].title, /React/i);
    });
});
