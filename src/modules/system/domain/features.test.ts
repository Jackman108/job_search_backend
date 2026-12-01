import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { OPTIONAL_FEATURES, parseFeatureFlags } from './features.js';

describe('system feature flags', () => {
    it('defaults to launch scope with every optional feature off', () => {
        const flags = parseFeatureFlags(undefined);
        for (const f of OPTIONAL_FEATURES) assert.equal(flags[f], false);
        assert.deepEqual(parseFeatureFlags(''), flags);
    });

    it('enables listed features and ignores unknown tokens', () => {
        const flags = parseFeatureFlags('jsjob, telegram  bogus');
        assert.equal(flags.jsjob, true);
        assert.equal(flags.telegram, true);
        assert.equal(flags.superjob, false);
        assert.equal('bogus' in flags, false);
    });

    it('all turns every optional feature on', () => {
        const flags = parseFeatureFlags('all');
        for (const f of OPTIONAL_FEATURES) assert.equal(flags[f], true);
    });
});
