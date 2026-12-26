BEGIN;
CREATE SCHEMA IF NOT EXISTS yukti;
REVOKE ALL ON SCHEMA yukti FROM PUBLIC, anon, authenticated;
SET LOCAL search_path TO yukti, pg_catalog;

 CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, college TEXT NOT NULL, branch TEXT NOT NULL,
  graduation_year BIGINT NOT NULL, target_role TEXT NOT NULL, provider TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student','admin')), created_at BIGINT NOT NULL
 );
 CREATE TABLE IF NOT EXISTS settings (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  duration BIGINT NOT NULL, daily_minutes BIGINT NOT NULL DEFAULT 60, plan_start BIGINT NOT NULL,
  finished_modules TEXT NOT NULL DEFAULT '[]', theme TEXT NOT NULL DEFAULT 'light',
  resume TEXT NOT NULL DEFAULT '{}', code_drafts TEXT NOT NULL DEFAULT '{}', drive_tasks TEXT NOT NULL DEFAULT '{}',
  updated_at BIGINT NOT NULL
 );
 CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, icon TEXT NOT NULL, topics TEXT NOT NULL, level TEXT NOT NULL,
  lesson TEXT NOT NULL, explanation TEXT NOT NULL, creator TEXT NOT NULL, source TEXT NOT NULL, rowid BIGINT GENERATED ALWAYS AS IDENTITY
 );
 CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY, subject_id TEXT NOT NULL REFERENCES subjects(id), text TEXT NOT NULL,
  options TEXT NOT NULL, answer BIGINT NOT NULL, provenance TEXT NOT NULL DEFAULT 'Original practice question'
 );
 CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE, role TEXT NOT NULL, initial TEXT NOT NULL, topics TEXT NOT NULL, career TEXT NOT NULL, rowid BIGINT GENERATED ALWAYS AS IDENTITY
 );
 CREATE TABLE IF NOT EXISTS attempts (
  id BIGSERIAL PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id), subject_id TEXT NOT NULL REFERENCES subjects(id),
  selected BIGINT NOT NULL, correct BIGINT NOT NULL CHECK(correct IN(0,1)), attempted_at BIGINT NOT NULL,
  request_id TEXT NOT NULL, feedback TEXT NOT NULL, UNIQUE(user_id,request_id)
 );
 CREATE INDEX IF NOT EXISTS attempts_user ON attempts(user_id,attempted_at);
 CREATE TABLE IF NOT EXISTS reviews (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, subject_id TEXT NOT NULL REFERENCES subjects(id),
  round BIGINT NOT NULL, due BIGINT NOT NULL, mistakes BIGINT NOT NULL, PRIMARY KEY(user_id,subject_id)
 );
 CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, title TEXT NOT NULL, body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN('draft','pending','published','rejected')), created_at BIGINT NOT NULL,
  reviewed_by TEXT REFERENCES users(id), review_note TEXT, reviewed_at BIGINT
 );
 CREATE INDEX IF NOT EXISTS posts_status ON posts(status,created_at);
 CREATE TABLE IF NOT EXISTS replies (
  id TEXT PRIMARY KEY, post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','published','rejected')), created_at BIGINT NOT NULL
 );
 CREATE TABLE IF NOT EXISTS interview_reports (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, company_id TEXT NOT NULL REFERENCES companies(id),
  role TEXT NOT NULL, interview_date TEXT NOT NULL, round TEXT NOT NULL, topics TEXT NOT NULL, summary TEXT NOT NULL,
  source_url TEXT, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','published','rejected')),
  created_at BIGINT NOT NULL, reviewed_at BIGINT, reviewed_by TEXT REFERENCES users(id), review_note TEXT
 );
 CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY, subject_id TEXT REFERENCES subjects(id), url TEXT NOT NULL UNIQUE, title TEXT NOT NULL, creator TEXT NOT NULL,
  kind TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'unchecked', last_checked BIGINT, http_status BIGINT,
  etag TEXT,last_modified TEXT, note TEXT, active BIGINT NOT NULL DEFAULT 1, rowid BIGINT GENERATED ALWAYS AS IDENTITY
 );
 CREATE TABLE IF NOT EXISTS pipeline_runs (
  id TEXT PRIMARY KEY, started_at BIGINT NOT NULL, finished_at BIGINT, status TEXT NOT NULL, checked BIGINT NOT NULL DEFAULT 0, errors BIGINT NOT NULL DEFAULT 0
 );
 CREATE TABLE IF NOT EXISTS source_checks (
  id BIGSERIAL PRIMARY KEY, run_id TEXT NOT NULL REFERENCES pipeline_runs(id),
  source_id TEXT NOT NULL REFERENCES sources(id), checked_at BIGINT NOT NULL, status TEXT NOT NULL, http_status BIGINT, note TEXT
 );
 CREATE TABLE IF NOT EXISTS content_proposals (
  id TEXT PRIMARY KEY, url TEXT NOT NULL UNIQUE, title TEXT NOT NULL, creator TEXT NOT NULL, subject_id TEXT REFERENCES subjects(id),
  reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN('pending','approved','rejected')),
  submitted_by TEXT REFERENCES users(id), created_at BIGINT NOT NULL, reviewed_at BIGINT, reviewed_by TEXT REFERENCES users(id)
 );
 
COMMIT;
