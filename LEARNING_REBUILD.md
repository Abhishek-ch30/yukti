# Yukti learning workspace rebuild

## Audit and implementation sequence

The existing application uses React/Vite, a Node HTTP API and Supabase-backed private PostgreSQL storage. Authentication and enrolled-profile checks already protect lesson access. Questions, attempts, spaced review, source checks and interview reports have persistent identifiers. The previous catalog is a collection of short topic summaries. Its dashboard gives equal weight to many actions, and opening a lesson does not create a durable URL.

1. Define a placement-oriented curriculum map by discipline, distinguish available teaching units from planned coverage, and retain existing topic identifiers and attempts.
2. Author structured pilot lessons against authoritative sources. Validate metadata, prerequisites, practice and simulation results before rendering. Retain short existing entries as recall material.
3. Build a learning-first dashboard, subject directory, topic routes and a focused lesson reader with outline, worked steps, glossary, guided simulation, application exercise, feedback and source references.
4. Keep existing schedule, accounts and assessment records. Add independently scored application questions using the existing protected answer-key and attempt tables. Separate recall checks from application evidence.
5. Add source-classified employer preparation evidence. Official interview guides and practice examples are distinct from dated candidate recollections; historical questions need specific evidence and permission to publish.
6. Verify curriculum mapping, UI routing, lesson schema, prerequisite graph, question-key protection, assessment results, mathematical and algorithmic simulations, and build.

## Dependencies and implementation

Branch profile → canonical curriculum map → topic IDs → lesson version + assessment IDs → schedule and learning evidence → dashboards and lesson routes.

Lesson objects are immutable, versioned plain data in the server repository. A validator checks required content, lesson identity, prerequisite references/cycles and question IDs. Full lessons and answer explanations are only served through the authenticated catalog and scored attempt response. React renders known section types as text. The existing database schema and user progress are preserved. A migration is unnecessary for the first phase because new questions and sources use the existing idempotent seed tables.

## Acceptance criteria

- Dashboard makes the next available full lesson visible for the selected branch and presents measurable study evidence.
- Each pilot contains a simple explanation, formal definition, terminology, worked steps, misconception guidance, applied exercise, solution, references, and a visualization or explanation-driven trace when applicable.
- Direct lesson URLs survive refresh and link from subject navigation, roadmap, revision, company and visual lab.
- Planned coverage and short recall material are clearly identified. Course completeness and verified hiring history are never inferred from lesson counts.
- Application questions use distinct question IDs and preserve previous attempts. Feedback explains mistakes and offers a concrete remediation step.
- External sources identify their provenance and type. Exact prior questions are published only when independently verifiable and permitted.
- Existing authentication, lesson access, saved progress, community and career tools continue to function.
- Unit/integration tests, production build and a browser rendering pass verify changes.

## Scope and review

The master prompt requires human technical and pedagogy review before declaring production publication. This phase is an authored pilot edition awaiting that review; the remaining course map is a development syllabus. Full academic programmes across all specializations and a verified historical company-question corpus require ongoing authoring and source review.

## Current implementation status

- 157 curriculum topics: 43 structured teaching units and 114 labeled recall references. All 15 mandatory CS pilot topics are included, along with foundational and applied engineering lessons. Independent human review remains pending.
- 373 topic assessment questions, plus 27 legacy subject questions. Additional application checks have protected keys and explanatory feedback. Prior recall evidence and badge history remain; both checks are required for the roadmap to mark a teaching unit checked.
- New dashboard, subject directory, persistent lesson/role URLs, prerequisite links and guided visuals. The schedule bounds study time to available material and leaves unallocated project/practice time.
- 12 employer tracks and 11 source-classified official hiring references, distinct from original mock exercises and moderated candidate reports. Verified dated employer question corpus remains empty.
- Remaining: full teaching coverage of the syllabus, independent content review, verified historical questions, a diagnostic, graded independent code-writing tasks, measured session duration, isolated multi-language execution, and formal security/accessibility reviews.
