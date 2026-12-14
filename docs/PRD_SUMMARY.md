# Approved PRD review

Reviewed all 24 pages, including the embedded prototype screenshots on pages 16-24.
The original is preserved without modification in `reference/Verdicta_PRD.pdf`.
SHA-256: `B8DABBF73BE05D5BAB92715C50AECD026E8A6971AC5631E6420C98CE37C8078A`.

## Product and acceptance criteria

The product is an Agentic FinTech Risk & Compliance workspace for credit underwriting,
KYC onboarding, transaction alerts, and fraud/AML investigations. Analysts, senior
underwriters, compliance officers, admins, and read-only auditors have different permissions.
AI prepares a recommendation; an authorised human records the final decision.

Eight specialised agents are supervised: Intake, Evidence, Policy, Risk, Investigation,
Critic, Report, and Supervisor. They return validated structured outputs, expose tools,
evidence, versions, latency, cost, and errors, and support visible pause/retry and skipping.
Policy retrieval references stored passages and exact versions. Deterministic code owns
score calculations and counterfactuals. A critic checks material claims against evidence.
Uploaded content is untrusted data, with detection/quarantine and injection evaluations.

The primary vertical slice is LN-2041, Ravi Menon's synthetic loan application: 850,000
loan, 32,000 monthly income, address mismatch, account age 12 days. Acceptance requires
7 of 8 agents (Investigation skipped with reason), a visible Policy Agent failure/retry,
score 82 from 30 + 25 + 15 + 12, and Escalate with LP-4.2 and KYC-2.1 citations. Corrected
address plus reduced loan yields simulated score 15 and “Approve after standard checks”;
address correction alone retains mandatory senior underwriting. This is a simulation,
not a case mutation or human decision.

Human decisions require validation, supporting policy, comment, authority confirmation,
and a second confirmation step; disagreements become evaluation feedback. Evidence previews
highlight conflicts. Append-only audit trails record agent/tool activity, retrievals,
state changes, and human actions. Metrics come from actual stored synthetic/live results,
with dataset, period, sample size, and formula, never prototype constants.

Fourteen eventual modules share the same case workspace. The UI uses the PRD's dark/light
tokens, responsive layouts, keyboard support, and synthetic-data notice. Other modules,
graphs, evaluation/analytics, settings, deployment, and a demo video arrive later.

## Section 16 sequence

| Milestone | Scope |
| --- | --- |
| M0 | Monorepo, Compose, CI definition, lint/tests, configuration, decisions |
| M1 | Schema/migrations, synthetic cases and policies/history, JWT/RBAC |
| M2 | Policy ingestion, chunking, embeddings, retrieval APIs |
| M3 | Real agent workflow, tools, retry, SSE, trace/cost/latency capture |
| M4 | Frontend shell and case workspace |
| M5 | Human decisions, information requests, comments, audit |
| M6 | Evidence previews, findings, deterministic counterfactuals |
| M7 | Module lists, profiles, relationship graph, traces |
| M8 | Computed metrics, labelled evaluations, injection suite, analytics |
| M9 | Settings, hardening, accessibility, deployment, demo |

## Ambiguities, contradictions, and blockers

1. **Missing standalone references:** the PDF says `prototype/` and `screenshots/` already
   exist, but those standalone references are absent from the workspace. Embedded screenshots
   are available. No M0 blocker;
   revisit UI detail before M4 and do not invent absent prototype data.
2. **Synthetic-only versus public data:** Sections 1/13 say synthetic only; Section 11
   allows public datasets. Human instruction permits properly licensed public data. Start
   with synthetic data; verify/record any public licence before import. No dataset in M0.
3. **Mandatory rules versus human authority:** Section 1.5 says policy “decides what must
   happen”; the human-decision invariant still applies. Policy constrains recommendations
   and permitted actions; it never submits a final decision. See DECISIONS entry 004.
4. **RBAC on every route versus bootstrapping:** JWT/RBAC is explicitly M1. M0 contains
   only public operational health and framework documentation; business routes do not exist.
   These public exceptions must remain explicit when auth is added.
5. **Recommendation/status aliases:** “Clear / Approve” and “Quarantine and escalate”
   appear in example data but are absent from canonical decision/status enums. Map Clear
   to Approve; model document quarantine independently of the case's Escalated status in M1.
6. **Escalation finality and re-review:** status Escalated can route to a senior reviewer,
   while metrics use “without a final human decision.” Keep escalation and terminal closure
   distinct when M1/M5 establish the lifecycle; document exact metric semantics before M8.
7. **Metric names versus formulas:** “Awaiting human approval” is defined as open score >=40,
   which is a priority filter, not necessarily completed reviews. Preserve the approved
   formula and explain it; do not silently reinterpret it. Empty denominators produce an
   explicit unavailable/insufficient-data result, not invented percentages.
8. **Confidence scales and absent neighbours:** retrieval scores are displayed 0-100 while
   vector similarity implementations vary. Normalise explicitly and record the method in M2;
   if no similar closed cases exist, show unavailable rather than invented agreement.
9. **Completion scope:** Section 18 names M0-M6 but also requires evaluation and deployment
   delivered in M8/M9. Milestone completion does not mean project-level completion.
10. **Environment:** Docker CLI/Compose were installed but the engine was initially stopped.
    Sandbox DNS prevented package downloads; approved normal network access was required.
    Runtime verification outcomes are recorded separately in `M0_VERIFICATION.md`.

None of these require implementing a later milestone during setup. LLM provider/model,
worker implementation, hosting, and public dataset selection remain deferred decisions.
