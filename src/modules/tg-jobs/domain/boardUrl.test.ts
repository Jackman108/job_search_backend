import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { detectBoardUrl, parseEnabledBoards, pickBoardFromUrls } from './boardUrl.js';

describe('boardUrl', () => {
    it('detects boards', () => {
        assert.equal(detectBoardUrl('https://hh.ru/vacancy/1')?.site, 'hh');
        assert.equal(detectBoardUrl('https://superjob.ru/vacancies/2')?.site, 'superjob');
        assert.equal(detectBoardUrl('https://avito.ru/moskva/vakansii/x')?.site, 'avito');
        assert.equal(detectBoardUrl('https://jsjob.test/a')?.site, 'jsjob');
    });

    it('priority hh > superjob', () => {
        assert.equal(pickBoardFromUrls(['https://superjob.ru/vacancies/1', 'https://hh.ru/vacancy/2'])?.site, 'hh');
    });

    it('parses TG_APPLY_BOARDS', () => {
        assert.ok(parseEnabledBoards('hh,jsjob').has('jsjob'));
        assert.equal(parseEnabledBoards('hh,jsjob').has('avito'), false);
    });

    it('defaults TG apply allowlist to hh only', () => {
        const set = parseEnabledBoards(undefined);
        assert.ok(set.has('hh'));
        assert.equal(set.has('superjob'), false);
        assert.equal(set.size, 1);
    });
});
