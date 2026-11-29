import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { detectBoardFromUrl, pickPrimaryBoard, titleLooksLikeJsRole } from './detectBoard.js';

describe('detectBoardFromUrl', () => {
    it('detects hh / superjob / avito / jsjob', () => {
        assert.equal(detectBoardFromUrl('https://hh.ru/vacancy/1')?.site, 'hh');
        assert.equal(detectBoardFromUrl('https://www.superjob.ru/vacancies/123')?.site, 'superjob');
        assert.equal(detectBoardFromUrl('https://www.avito.ru/moskva/vakansii/dev_1')?.site, 'avito');
        assert.equal(detectBoardFromUrl('https://jsjob.ru/vac/1')?.site, 'jsjob');
    });
});

describe('pickPrimaryBoard', () => {
    it('prefers hh over superjob', () => {
        const p = pickPrimaryBoard(['https://www.superjob.ru/vacancies/9', 'https://hh.ru/vacancy/8']);
        assert.equal(p?.site, 'hh');
    });
});

describe('titleLooksLikeJsRole', () => {
    it('matches JS titles', () => {
        assert.equal(titleLooksLikeJsRole('Senior Frontend React'), true);
        assert.equal(titleLooksLikeJsRole('DevOps engineer'), false);
    });
});
