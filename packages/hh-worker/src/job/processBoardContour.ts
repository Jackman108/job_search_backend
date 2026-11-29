import type { HhJob } from '@market-hunter/contracts';
import type { JobBroadcast } from './broadcast.types.js';
import type { ProcessJobDeps } from './processJob.deps.js';
import { readJob, updateJob } from './store.js';

type BoardJob = Extract<
    HhJob,
    { kind: 'sjSerp' | 'sjApply' | 'avitoSerp' | 'avitoApply' | 'jsjobSerp' | 'jsjobApply' }
>;

function markDone(id: string, broadcast: JobBroadcast, lastEvent: string): void {
    updateJob(id, {
        status: 'done',
        finishedAt: new Date().toISOString(),
        lastEvent,
        lastEventAt: new Date().toISOString(),
    });
    broadcast.broadcast(lastEvent);
}

/** Run sj / avito / jsjob contour jobs. Returns true if handled. */
export async function processBoardContourJob(
    id: string,
    job: HhJob,
    deps: ProcessJobDeps,
    broadcast: JobBroadcast,
): Promise<boolean> {
    if (
        job.kind !== 'sjSerp' &&
        job.kind !== 'sjApply' &&
        job.kind !== 'avitoSerp' &&
        job.kind !== 'avitoApply' &&
        job.kind !== 'jsjobSerp' &&
        job.kind !== 'jsjobApply'
    ) {
        return false;
    }
    const boardJob = job as BoardJob;

    if (boardJob.kind === 'sjSerp') {
        if (!deps.sjVacancyRepo) {
            throw new Error('sjVacancyRepo missing — wire createProcessJobDeps for sjSerp');
        }
        const { runSjSerp } = await import('../run/sj/runSjSerp.js');
        const result = await runSjSerp(boardJob.payload, {
            broadcast,
            sjVacancyRepo: deps.sjVacancyRepo,
        });
        if (readJob(id)?.status === 'cancelled') return true;
        markDone(id, broadcast, `SuperJob SERP upserted=${result.upserted}`);
        return true;
    }

    if (boardJob.kind === 'sjApply') {
        const { runSjApply } = await import('../run/sj/runSjApply.js');
        await runSjApply(boardJob.payload, broadcast);
        if (readJob(id)?.status === 'cancelled') return true;
        markDone(id, broadcast, readJob(id)?.lastEvent || 'SuperJob apply done');
        return true;
    }

    if (boardJob.kind === 'avitoSerp') {
        if (!deps.avitoVacancyRepo) {
            throw new Error('avitoVacancyRepo missing — wire createProcessJobDeps for avitoSerp');
        }
        const { runAvitoSerp } = await import('../run/avito/runAvitoSerp.js');
        const result = await runAvitoSerp(boardJob.payload, {
            broadcast,
            avitoVacancyRepo: deps.avitoVacancyRepo,
        });
        if (readJob(id)?.status === 'cancelled') return true;
        markDone(id, broadcast, `Avito SERP mode=${result.mode} upserted=${result.upserted}`);
        return true;
    }

    if (boardJob.kind === 'avitoApply') {
        const { runAvitoApply } = await import('../run/avito/runAvitoApply.js');
        await runAvitoApply(boardJob.payload, broadcast);
        if (readJob(id)?.status === 'cancelled') return true;
        markDone(id, broadcast, readJob(id)?.lastEvent || 'Avito apply done');
        return true;
    }

    if (boardJob.kind === 'jsjobSerp') {
        if (!deps.jsjobVacancyRepo) {
            throw new Error('jsjobVacancyRepo missing — wire createProcessJobDeps for jsjobSerp');
        }
        const { runJsJobSerp } = await import('../run/jsjob/runJsJobSerp.js');
        const result = await runJsJobSerp(boardJob.payload, {
            broadcast,
            jsjobVacancyRepo: deps.jsjobVacancyRepo,
        });
        if (readJob(id)?.status === 'cancelled') return true;
        markDone(id, broadcast, `JS Job SERP mode=${result.mode} upserted=${result.upserted}`);
        return true;
    }

    const { runJsJobApply } = await import('../run/jsjob/runJsJobApply.js');
    await runJsJobApply(boardJob.payload, broadcast);
    if (readJob(id)?.status === 'cancelled') return true;
    markDone(id, broadcast, readJob(id)?.lastEvent || 'JS Job apply done');
    return true;
}
