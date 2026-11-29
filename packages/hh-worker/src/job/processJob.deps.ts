import type { BoardFeedbackRepo, BoardVacancySource } from './boardFeedbackRepo.types.js';
import type { BoardVacancyRepo } from './boardVacancyRepo.types.js';
import type { JobBroadcast } from './broadcast.types.js';
import type { CredentialsRepo } from './credentialsRepo.types.js';
import type { JobCounters } from './counters.types.js';
import type { FeedbackRepo } from './feedbackRepo.types.js';
import type { ResumeRepo } from './resumeRepo.types.js';
import type { VacancyRepo } from './vacancyRepo.types.js';

/** Injected ports for `processJob` — no API `@services` / `@server` imports. */
export interface ProcessJobDeps {
    counters: JobCounters;
    broadcast: JobBroadcast;
    vacancyRepo: VacancyRepo;
    feedbackRepo: FeedbackRepo;
    resumeRepo: ResumeRepo;
    /** Required when job payload.password is empty (default after S2 redact-on-write). */
    credentialsRepo: CredentialsRepo;
    /** SuperJob contour — required for sjSerp. */
    sjVacancyRepo?: BoardVacancyRepo;
    /** Avito contour — required for avitoSerp. */
    avitoVacancyRepo?: BoardVacancyRepo;
    /** JS Job contour — required for jsjobSerp. */
    jsjobVacancyRepo?: BoardVacancyRepo;
    sjFeedbackRepo?: BoardFeedbackRepo;
    avitoFeedbackRepo?: BoardFeedbackRepo;
    jsjobFeedbackRepo?: BoardFeedbackRepo;
    sjVacancySource?: BoardVacancySource;
    avitoVacancySource?: BoardVacancySource;
    jsjobVacancySource?: BoardVacancySource;
}

/** Narrower slice for Puppeteer scenarios (repos + broadcast; no API imports). */
export type ScenarioDeps = Pick<ProcessJobDeps, 'vacancyRepo' | 'feedbackRepo' | 'resumeRepo' | 'broadcast'>;
