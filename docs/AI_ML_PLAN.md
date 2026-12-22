# AI / ML Workstream Plan

Owner: Sanjay

## Initial capabilities
1. Intent extraction for food, budget, time, dietary preferences and campus zone.
2. Menu retrieval and semantic ranking grounded in approved vendor/menu data.
3. Queue/preparation-time estimation using vendor and order signals when sufficient data exists.
4. Optional speech input/output behind provider adapters.
5. Food partner matching support using explicit preferences and eligibility rules; deterministic policy checks remain outside the model.

## Suggested architecture
- Keep model training/experimentation separate from production inference.
- Version datasets, features, model artifacts and evaluation reports.
- Expose a typed inference interface (HTTP or Python package) with request/response schemas.
- Backend owns authentication, rate limits, policy checks and final decisions.
- LLM outputs must be structured and validated; never trust free-form model text as an executable command.
- Ground assistant answers in current menu, stock, campus rules and queue data. If evidence is missing, say so.

## Proposed tools (evaluate before adopting)
- Python 3.13, notebooks for exploration
- PyTorch and scikit-learn for model experiments as appropriate
- Hugging Face Transformers / sentence-transformers for embedding and reranking experiments
- BGE embedding/reranker family as a candidate, evaluated against simpler baselines
- MLflow or lightweight experiment tracking
- Gemini or another approved LLM provider via an abstraction
- LangGraph only for workflows that need explicit state/branching
- Sarvam speech services only after access, language tests and consent review

## Evaluation gates
- Intent extraction: precision/recall by intent and language
- Retrieval: Recall@K / nDCG@K on curated campus queries
- Ranking: relevance and constraint satisfaction (budget, availability, campus mode)
- Queue estimate: MAE and calibration once sufficient operational data exists
- Safety: prompt-injection tests, stale-data tests, unsupported-claim tests and privacy tests
- Latency and cost: p50/p95 latency and cost per successful task

## Data and governance
Use synthetic or consented, minimised data for development. Do not train on private student messages or personal data without explicit legal basis and approval. Document data provenance, licences, retention, model cards and known limitations. Start with deterministic baselines; do not claim model training or accuracy until measured.
