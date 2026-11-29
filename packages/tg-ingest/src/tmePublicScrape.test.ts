import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseTmeHtml } from './tmePublicScrape.js';

describe('parseTmeHtml', () => {
    it('extracts message id, text, datetime', () => {
        const html = [
            '<div class="tgme_widget_message js-widget_message" data-post="forjunior/42">',
            '<div class="tgme_widget_message_text js-message_text" dir="auto">Acme — Frontend<br>hr@acme.ru</div>',
            '<time datetime="2026-11-28T12:00:00+00:00"></time>',
            '</div>',
        ].join('');
        const posts = parseTmeHtml(html);
        assert.equal(posts.length, 1);
        assert.equal(posts[0].messageId, 42);
        assert.match(posts[0].text, /Frontend/);
        assert.equal(posts[0].postedAt?.toISOString(), '2026-11-28T12:00:00.000Z');
    });
});
