import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createFileJobStore } from './createFileJobStore.js';

describe('createFileJobStore', () => {
    it('exposes JobStorePort methods bound to the file store', () => {
        const store = createFileJobStore();
        assert.equal(typeof store.jobsDir, 'string');
        assert.equal(typeof store.writeJob, 'function');
        assert.equal(typeof store.readJob, 'function');
        assert.equal(typeof store.updateJob, 'function');
        assert.equal(typeof store.listJobs, 'function');
        assert.equal(typeof store.claimQueuedJob, 'function');
        assert.equal(typeof store.enqueueSendFeedback, 'function');
        assert.equal(typeof store.enqueueGetFeedback, 'function');
        assert.equal(typeof store.enqueueSyncResume, 'function');
        assert.equal(typeof store.enqueueTgIngest, 'function');
        assert.equal(typeof store.writeCaptchaAnswer, 'function');
        assert.equal(typeof store.takeCaptchaAnswer, 'function');
        assert.equal(typeof store.captchaAnswerPath, 'function');
    });
});
