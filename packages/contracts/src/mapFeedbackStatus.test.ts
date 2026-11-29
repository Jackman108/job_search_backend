import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { mapFeedbackStatus, pickBestFeedbackStatus } from './mapFeedbackStatus.js';

describe('contracts mapFeedbackStatus', () => {
    it('maps invite / reject / archive', () => {
        assert.equal(mapFeedbackStatus('Приглашение на работу'), 'Приглашение');
        assert.equal(mapFeedbackStatus('Отказ'), 'Отказ');
        assert.equal(mapFeedbackStatus('Вакансия в архиве'), 'Вакансия в архиве');
        assert.equal(mapFeedbackStatus('не готовы пригласить вас'), 'Отказ');
    });

    it('pickBest prefers reject over invite', () => {
        assert.equal(pickBestFeedbackStatus(['Собеседование', 'Отказ']), 'Отказ');
    });
});
