import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { __resetRedisJobMirrorForTests, isRedisJobStoreEnabled, redisJobKeys, redisJobUrl } from './redisJobMirror.js';

describe('redisJobMirror config', () => {
    afterEach(() => {
        __resetRedisJobMirrorForTests();
        delete process.env.HH_JOB_STORE;
        delete process.env.HH_JOB_REDIS_URL;
        delete process.env.REDIS_URL;
    });

    it('defaults to file store (disabled)', () => {
        assert.equal(isRedisJobStoreEnabled({}), false);
        assert.equal(isRedisJobStoreEnabled({ HH_JOB_STORE: 'file' }), false);
    });

    it('enables on HH_JOB_STORE=redis', () => {
        assert.equal(isRedisJobStoreEnabled({ HH_JOB_STORE: 'redis' }), true);
        assert.equal(isRedisJobStoreEnabled({ HH_JOB_STORE: 'REDIS' }), true);
    });

    it('resolves redis URL with fallbacks', () => {
        assert.equal(redisJobUrl({}), 'redis://127.0.0.1:6379');
        assert.equal(redisJobUrl({ REDIS_URL: 'redis://a:1' }), 'redis://a:1');
        assert.equal(redisJobUrl({ HH_JOB_REDIS_URL: 'redis://b:2', REDIS_URL: 'redis://a:1' }), 'redis://b:2');
    });

    it('exposes stable redis key helpers', () => {
        assert.equal(redisJobKeys.JOB_KEY('abc'), 'mh:hh:job:abc');
        assert.equal(redisJobKeys.JOB_SET, 'mh:hh:jobs');
        assert.equal(redisJobKeys.QUEUE_NAME, 'mh-hh-jobs');
    });
});
