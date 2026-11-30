import type { HhJob } from '@market-hunter/contracts';
import type { JobBroadcast } from './broadcast.types.js';
import type { ProcessJobDeps } from './processJob.deps.js';
import { readJob, updateJob } from './store.js';

const KINDS = new Set(['sjFeedbackRefresh', 'avitoFeedbackRefresh', 'jsjobFeedbackRefresh']);

function markDone(id: string, broadcast: JobBroadcast, lastEvent: string): void {
    updateJob(id, {
        status: 'done',
        finishedAt: new Date().toISOString(),
        lastEvent,
        lastEventAt: new Date().toISOString(),
    });
    broadcast.broadcast(lastEvent);
}

/** Run board feedback refresh jobs. */
export async function processBoardFeedbackJob(
    id: string,
    job: HhJob,
    deps: ProcessJobDeps,
    broadcast: JobBroadcast,
): Promise<boolean> {
    if (!KINDS.has(job.kind)) return false;

    if (job.kind === 'sjFeedbackRefresh') {
        if (!deps.sjFeedbackRepo || !deps.sjVacancySource) {
            throw new Error('sjFeedbackRepo/sjVacancySource missing for sjFeedbackRefresh');
        }
        const { runSjFeedbackRefresh } = await import('../run/board/runBoardFeedbackRefresh.js');
        const result = await runSjFeedbackRefresh(job.payload, {
            broadcast,
            feedbackRepo: deps.sjFeedbackRepo,
            vacancySource: deps.sjVacancySource,
        });
        if (readJob(id)?.status === 'cancelled') return true;
        markDone(id, broadcast, `SuperJob feedback mode=${result.mode} upserted=${result.upserted}`);
        return true;
    }

    if (job.kind === 'avitoFeedbackRefresh') {
        if (!deps.avitoFeedbackRepo || !deps.avitoVacancySource) {
            throw new Error('avitoFeedbackRepo/avitoVacancySource missing for avitoFeedbackRefresh');
        }
        const { runAvitoFeedbackRefresh } = await import('../run/board/runBoardFeedbackRefresh.js');
        const result = await runAvitoFeedbackRefresh(job.payload, {
            broadcast,
            feedbackRepo: deps.avitoFeedbackRepo,
            vacancySource: deps.avitoVacancySource,
        });
        if (readJob(id)?.status === 'cancelled') return true;
        markDone(id, broadcast, `Avito feedback mode=${result.mode} upserted=${result.upserted}`);
        return true;
    }

    if (!deps.jsjobFeedbackRepo || !deps.jsjobVacancySource) {
        throw new Error('jsjobFeedbackRepo/jsjobVacancySource missing for jsjobFeedbackRefresh');
    }
    const { runJsJobFeedbackRefresh } = await import('../run/board/runBoardFeedbackRefresh.js');
    const result = await runJsJobFeedbackRefresh(job.payload, {
        broadcast,
        feedbackRepo: deps.jsjobFeedbackRepo,
        vacancySource: deps.jsjobVacancySource,
    });
    if (readJob(id)?.status === 'cancelled') return true;
    markDone(id, broadcast, `JS Job feedback mode=${result.mode} upserted=${result.upserted}`);
    return true;
}
