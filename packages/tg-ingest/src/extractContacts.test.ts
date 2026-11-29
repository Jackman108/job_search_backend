import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pickPrimaryEmail, pickPrimaryPhone } from './extractContacts.js';

describe('extractContacts', () => {
    it('picks email and phone', () => {
        const t = 'Пишите hr@acme.ru или +7 (999) 123-45-67';
        assert.equal(pickPrimaryEmail(t), 'hr@acme.ru');
        assert.ok(pickPrimaryPhone(t)?.includes('999'));
    });
});
