# AI / ML structure

```text
ml/
├── assistant/                # Assistant intent, grounding, and prompt evaluation
├── matching/                 # Food-partner matching feature pipelines and baselines
├── recommendations/          # Menu/vendor ranking and retrieval models
├── forecasting/              # Queue and preparation-time forecasting
├── data/
│   ├── manifests/             # Dataset provenance and version manifests
│   └── synthetic/             # Synthetic development examples only
├── notebooks/                 # Exploration, not production code
├── src/
│   ├── features/
│   ├── retrieval/
│   ├── ranking/
│   ├── intent/
│   ├── queue_estimation/
│   └── common/
├── training/
├── evaluation/
│   ├── datasets/
│   ├── metrics/
│   └── reports/
├── artifacts/                 # Git-ignored model outputs
├── serving/
│   ├── schemas/
│   └── api/
├── model_cards/
└── README.md
```

## Model governance
Sanjay owns experiments and evaluation. Start with deterministic baselines; add learned models only when measured improvement justifies complexity. Version datasets and model artifacts, document licences/provenance, evaluate latency/cost/safety, and keep policy enforcement outside model predictions.
