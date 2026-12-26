# Canonical content format

The version-controlled server repository is the source of truth. The catalog combines original short references with structured teaching editions using stable topic identifiers. The server learning catalog validates every edition and its directed prerequisite graph before startup. The topic index contains public scheduling metadata without answer keys.

Each teaching edition includes a stable topic ID, title, difficulty, estimated study duration, prerequisites, learning objectives, glossary, ordered section headings and plain-text explanations, worked-example steps, guided visualization identifier, optional tested code, misconception corrections, self-check practice and worked solution, original assessment items, references with type and URL, version and review status. React renders known fields as text. It never executes lesson-supplied HTML or scripts.

Question IDs remain stable. Earlier recall IDs are preserved. Application questions have additional identifiers; correct choices and distractor explanations are server-only. Authenticated students receive question options and conceptual hints. The scored attempt endpoint returns answer and remediation after submission. Historical recall evidence is preserved; both recall and application checks are required for the roadmap to mark a teaching topic checked.

The curriculum validator checks uniqueness, answer-index validity, required teaching fields, HTTPS references and prerequisite graph cycles. Structural validation does not replace independent academic or human editorial review. Every author edition is marked review pending. Verify technical facts, execute reference implementations, inspect assessment reasoning and review provenance before approving a published edition.

Existing PostgreSQL questions, attempts, source and review entities are preserved. New questions and registered sources are seeded using conflict-safe inserts. Per-student schedules are computed separately from canonical content.
