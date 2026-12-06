import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { accountRestrictMatches } from './accountRestrict.js';

describe('accountRestrictMatches', () => {
    it('detects RU restriction copy', () => {
        assert.equal(accountRestrictMatches('Ваш аккаунт временно заблокирован'), true);
        assert.equal(accountRestrictMatches('Доступ ограничен из‑за подозрительной активности'), true);
        assert.equal(accountRestrictMatches('Мы ограничили доступ к аккаунту'), true);
    });

    it('ignores normal login errors', () => {
        assert.equal(accountRestrictMatches('Неправильные данные для входа'), false);
        assert.equal(accountRestrictMatches(''), false);
    });
});
