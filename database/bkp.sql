CREATE TABLE action_text_rich_texts (
    id VARCHAR PRIMARY KEY,
    name TEXT NOT NULL,
    body TEXT NOT NULL,
    record_type TEXT NOT NULL,
    record_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE active_storage_attachments (
    id VARCHAR PRIMARY KEY,
    name TEXT NOT NULL,
    record_type TEXT NOT NULL,
    record_id BIGINT NOT NULL,
    blob_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (blob_id) REFERENCES active_storage_blobs(id)
);

CREATE TABLE active_storage_blobs (
    id VARCHAR PRIMARY KEY,
    key TEXT NOT NULL,
    filename TEXT NOT NULL,
    content_type TEXT NOT NULL,
    metadata TEXT,
    service_name TEXT NOT NULL,
    byte_size BIGINT NOT NULL,
    checksum TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE active_storage_variant_records (
    id VARCHAR PRIMARY KEY,
    blob_id BIGINT NOT NULL,
    variation_digest TEXT NOT NULL,
    FOREIGN KEY (blob_id) REFERENCES active_storage_blobs(id)
);

CREATE TABLE users (
    id VARCHAR PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    encrypted_password TEXT NOT NULL,
    reset_password_token TEXT UNIQUE,
    reset_password_sent_at TIMESTAMP,
    remember_created_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    role INTEGER NOT NULL
);

CREATE TABLE candidates (
    id VARCHAR PRIMARY KEY,
    user_id BIGINT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    country TEXT NOT NULL,
    state TEXT NOT NULL,
    city TEXT NOT NULL,
    looking_for TEXT,
    years_of_experience FLOAT,
    profile_headline TEXT,
    short_description TEXT,
    phone_number TEXT UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE candidates_skills (
    id VARCHAR PRIMARY KEY,
    candidate_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    FOREIGN KEY (candidate_id) REFERENCES candidates(id),
    FOREIGN KEY (skill_id) REFERENCES skills(id)
);

CREATE TABLE employers (
    id VARCHAR PRIMARY KEY,
    user_id BIGINT NOT NULL,
    company_name TEXT NOT NULL,
    webpage TEXT,
    address TEXT,
    country TEXT,
    state TEXT,
    city TEXT,
    work_email TEXT UNIQUE NOT NULL,
    industry TEXT,
    number_of_employees TEXT,
    tagline TEXT,
    company_description TEXT,
    name TEXT,
    mobile TEXT UNIQUE,
    position TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE job_posts (
    id VARCHAR PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    salary_min INTEGER,
    salary_max INTEGER,
    country TEXT,
    state TEXT,
    city TEXT,
    experience TEXT,
    industry TEXT,
    job_type TEXT,
    employer_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status TEXT NOT NULL,
    FOREIGN KEY (employer_id) REFERENCES employers(id)
);

CREATE TABLE job_posts_skills (
    id VARCHAR PRIMARY KEY,
    job_post_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    FOREIGN KEY (job_post_id) REFERENCES job_posts(id),
    FOREIGN KEY (skill_id) REFERENCES skills(id)
);

CREATE TABLE skills (
    id VARCHAR PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE taggings (
    id VARCHAR PRIMARY KEY,
    tag_id BIGINT NOT NULL,
    taggable_type TEXT NOT NULL,
    taggable_id BIGINT NOT NULL,
    tagger_type TEXT,
    tagger_id BIGINT,
    context TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    tenant TEXT,
    FOREIGN KEY (tag_id) REFERENCES tags(id)
);

CREATE TABLE tags (
    id VARCHAR PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    taggings_count INTEGER DEFAULT 0
);
