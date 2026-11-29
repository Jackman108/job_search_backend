-- Avito + JS Job contours (TEXT ids), same shape as sj_*.
CREATE TABLE IF NOT EXISTS avito_vacancies (
    user_id UUID NOT NULL,
    id TEXT NOT NULL,
    title_vacancy VARCHAR(255),
    url_vacancy TEXT,
    title_company VARCHAR(255),
    url_company TEXT,
    vacancy_status VARCHAR(50),
    response_date TIMESTAMPTZ,
    contact_email TEXT,
    contact_phone TEXT,
    posted_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, id)
);
CREATE INDEX IF NOT EXISTS avito_vacancies_user_response_date
    ON avito_vacancies (user_id, response_date DESC NULLS LAST);

CREATE TABLE IF NOT EXISTS avito_feedbacks (
    user_id UUID NOT NULL,
    id TEXT NOT NULL,
    vacancy_id TEXT NOT NULL,
    feedback_text TEXT,
    feedback_date TIMESTAMPTZ DEFAULT NOW(),
    response_status VARCHAR(50),
    title_vacancy VARCHAR(255),
    title_company VARCHAR(255),
    PRIMARY KEY (user_id, id)
);
CREATE INDEX IF NOT EXISTS avito_feedbacks_user_feedback_date
    ON avito_feedbacks (user_id, feedback_date DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS avito_feedbacks_user_vacancy_id
    ON avito_feedbacks (user_id, vacancy_id);

CREATE TABLE IF NOT EXISTS jsjob_vacancies (
    user_id UUID NOT NULL,
    id TEXT NOT NULL,
    title_vacancy VARCHAR(255),
    url_vacancy TEXT,
    title_company VARCHAR(255),
    url_company TEXT,
    vacancy_status VARCHAR(50),
    response_date TIMESTAMPTZ,
    contact_email TEXT,
    contact_phone TEXT,
    posted_at TIMESTAMPTZ,
    PRIMARY KEY (user_id, id)
);
CREATE INDEX IF NOT EXISTS jsjob_vacancies_user_response_date
    ON jsjob_vacancies (user_id, response_date DESC NULLS LAST);

CREATE TABLE IF NOT EXISTS jsjob_feedbacks (
    user_id UUID NOT NULL,
    id TEXT NOT NULL,
    vacancy_id TEXT NOT NULL,
    feedback_text TEXT,
    feedback_date TIMESTAMPTZ DEFAULT NOW(),
    response_status VARCHAR(50),
    title_vacancy VARCHAR(255),
    title_company VARCHAR(255),
    PRIMARY KEY (user_id, id)
);
CREATE INDEX IF NOT EXISTS jsjob_feedbacks_user_feedback_date
    ON jsjob_feedbacks (user_id, feedback_date DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS jsjob_feedbacks_user_vacancy_id
    ON jsjob_feedbacks (user_id, vacancy_id);
