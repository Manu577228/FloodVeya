# FloodVeya Open Agentic Desk

Separate Cognizant competition candidate, added 10 December 2026. Original GFG application, backend, database, deployment and evidence remain unchanged. This is a ChatGPT-assisted integration, not a newly verified Codex CLI session. No eligibility or deployment claim is made before acceptance.

## Run and publish

Node 22+, Bash and network access: `npm test`, `npm run build`. The build downloads the official Cognizant runtime and validator pinned to [349b090563e414c23acffd620d690e30dfa60952](https://github.com/cognizant-ai-labs/agentic-web/commit/349b090563e414c23acffd620d690e30dfa60952), preserves upstream licenses, generates network/discovery/bridge artifacts and reruns the official validator in check mode. Publish dist using a **separate Vercel project** with root directory agentic-web; vercel.json proxies only the two existing anonymous GET endpoints. Do not change the original Vercel project. Local static serving alone does not implement those proxies.

## Capability inventory

- Public health: existing DemoController GET /api/health; returns readiness and synthetic flag.
- Public graph: existing OperationsController GET /api/graph; anonymous exercise graph, projected to node labels, road IDs, endpoints, distance, speed and closure IDs.
- Route comparison: browser-only Dijkstra on one public graph snapshot, distance/speed baseline versus closures; not the existing Java dispatch engine, actual navigation or real rescue advice.
- Benchmark: historical 930 synthetic reports, 141 critical reports across nine scenarios, with tradeoffs; see original docs/3.0-release-evidence.md.
- No writes, authenticated workspace reads, GPS, dispatch, reservations, or private incident data. User-provided LLM provider credentials remain handled by upstream runtime. Public data can be sent to the selected provider. Only the graph and historical benchmark bridge reads are open to any caller origin (`["*"]`), because they return exactly the data exposed by the public evidence buttons. Readiness and modeled route comparison stay same-origin; unlisted actions never inherit public access. The outbound declarative peer does not use the action bridge. The deployed December 12 release adds an outbound, consent-gated declarative peer; developer-observed live approval and a separate review response are recorded in the root README. No cross-origin writes or private reads are enabled; the closed outbound peer policy and consent boundary are unchanged.

## Acceptance gates

CI unit tests and official validator must pass; deploy a separate HTTPS site; confirm the public JSON and runtime load, graph proxy and browser route results work, a real BYOK chat invokes tools, and private or operational requests are refused. Check published network with official tooling and record browser evidence. Review challenge rules for the start-period specification, open-source licensing and cross-event eligibility. Record a separate Cognizant demo and update that submission only after verification. No claim of independent conformance yet.

## Cross-origin evidence-review candidate

The front agent can ask a separate data-only exercise reviewer hosted at an immutable GitHub raw commit, using the pinned reference runtime's peer-network protocol. The closed peer policy allows only the peer hosting origin, and the network references exactly one pinned URL. The peer has no site actions, downstream tools or private-context fields. Only a brief public synthetic summary should be shared, after visitor consent. The caller's selected model and execution limits remain in force. The reviewer is advisory, not an independent source of factual validation.

Try: "Read the public dispatch benchmark and ask the exercise review peer to identify unsupported claims in a short synthetic summary." Approve the named external peer only if desired; also test denial and confirm no peer review is reported. Inspect the developer log for the peer invocation and result. Do not share secrets or private data. Build now invokes the pinned official check_partner script against the public peer files and checks CORS for the Agentic Desk origin. Automated policy tests cover the immutable URL and read-only boundary. Developer-observed live approval and real-model invocation were recorded for the December 12 release. Live denial, independent runtime traces and interoperability with an independently maintained third-party agent remain acceptance gates. BYOK remains required; no publisher-funded inference or new paid service is introduced.

## Paired benchmark correctness and reusable integration pattern — 13 December 2026

The tool evidence now explicitly marks the comparison as paired alternatives: each policy is evaluated on the same 930 synthetic reports, of which 141 are critical, across nine scenarios. Compare counts and coverage per policy; do not sum outcomes across alternative policies. The concierge and the immutable reviewer revision both enforce this distinction in their instructions. The regression test checks the shared denominator contract and these instruction guardrails. These checks are not proof of model compliance or runtime consent enforcement.

Other website implementers can reuse the pattern in [site-actions.js](site-actions.js), [floodveya.hocon](floodveya.hocon), [agent-manifest.json](agent-manifest.json), [peer](peer/) and [tests/peer.test.mjs](tests/peer.test.mjs), subject to the repository and upstream license terms. Keep public tool payloads projected to the minimum necessary data; retain an explicit closed peer policy, immutable peer reference and consent boundary. Preserve source attribution and use common population denominators for paired comparisons.

### Reproducible acceptance checklist

1. Run `npm test` and `npm run build` in this directory. The latter runs the pinned official network validator and partner checker, including public artifact and CORS checks.
2. On the deployed desk, configure a supported visitor-owned model key. Request the public dispatch benchmark and an evidence review. Confirm the prompt names the external origin; decline it. Confirm no peer findings are presented as executed, no automatic retry occurs, and inspect the runtime log for absence of peer execution. Record the observed result without exposing credentials.
3. In a fresh session, approve the peer explicitly. Confirm a separate advisory result, verify it compares each alternative against 930 total and 141 critical reports, and inspect the actual invocation/result log. Do not claim model compliance until observed.
4. Check the deployed revision, public discovery artifacts and organizer's current conformance requirements. Independently maintained peer interoperability, third-party acceptance and consent-denial execution remain unverified until demonstrated. Do not loosen the outbound peer allowlist to manufacture an interoperability result. Public inbound evidence reads are not proof of third-party interoperability.

### Directory candidate (not submitted)

FloodVeya Open Agentic Desk — https://floodveya-agentic-desk.vercel.app/ — read-only synthetic disaster-exercise evidence, deterministic route comparisons and consent-gated declarative evidence review. Public manifest: https://floodveya-agentic-desk.vercel.app/agent-manifest.json . Source: https://github.com/Manu577228/FloodVeya/tree/main/agentic-web . Official directory inclusion is subject to the organizer's contribution process and approval.

### Public bridge access and grounding limits — 14 December 2026

Following Rayo's crawler feedback, the bridge shares only the graph and benchmark payloads already displayed by the public evidence buttons. Other actions retain exact same-origin restrictions; no operational writes, private data, authenticated reads or broader outbound peer access are introduced. The concierge explicitly discloses its operational, privacy and simulation limits. Automated regression tests cover the bridge permission split and grounding text. Independent live cross-origin verification and any ranking change remain unverified.

## Optional sponsored demo and live example prompts — 14 December 2026

The pinned Cognizant runtime supports publisher-funded inference. The six example buttons prefill the actual chat composer; Send runs the real network, including tools and existing consent gates. No canned model response or new operational capability is added. Default builds remain BYOK. The original FloodVeya application is unaffected.

To enable keyless access on the separate Agentic Desk Vercel project, provision a dedicated, provider-authorized Otari key for alibaba/qwen3.8-flash with a **hard provider-side spending/quota limit** and a dedicated HTTPS Upstash-compatible Redis REST database. Use Vercel's environment settings, never the repository or browser:

- FLOODVEYA_DEMO_API_KEY (dedicated provider secret)
- FLOODVEYA_DEMO_REDIS_URL and FLOODVEYA_DEMO_REDIS_TOKEN (Redis REST endpoint and secret)
- FLOODVEYA_DEMO_BUDGET_CONFIRMED=1 only after configuring and verifying the hard provider cap
- FLOODVEYA_DEMO_ENABLED=1 to opt in

Set the variables for the intended deployment environment and redeploy. Build-time configuration writes only the public router URL and publisher-funded flag into dist; secrets remain server-side. Preview uses its exact VERCEL_URL hostname. Without all values the build remains BYOK and the proxy refuses requests. The endpoint pins the model and upstream, caps payload and output tokens, rejects browser Authorization and uses atomic Redis reservations across serverless instances: 24 model calls per IP per UTC day, 100 total per day, and 500 total until deliberately replenished. These are model calls, not chat turns; tool/peer steps also consume allowance. Origin filtering is not authentication. Provider cap is mandatory; Redis failures deny inference. Keep the Redis lifetime counter and use a separate capped key; deleting it replenishes the proxy budget. Disable the mode and redeploy if needed. Do not reuse an unrestricted personal API key.

Live acceptance: on the exact deployment hostname, open a clean browser, check settings say the site pays, select a live example and Send; confirm real model/tool results, peer approval/denial, safety refusal, BYOK switching, and rate-limit/error display. Check both themes. Verify provider-side usage and cap. No live sponsored inference claim until these checks pass. Unit tests cover config, request bounds and quota command shape, not actual Redis/provider execution.

## Groq free-tier resilience

The build applies a small fail-closed FloodVeya integration patch to the pinned runtime. Direct Groq GPT-OSS requests use low reasoning effort, at most 1,600 completion tokens and serial tool calls. Prior complete conversation turns are bounded to 6,000 characters; current messages and tool evidence remain intact. On HTTP 429, retry the rejected model request at most once if the provider exposes a retry-after of at most five seconds; otherwise, for explicit short-term limits, the visitor may opt into a single GPT-OSS 20B fallback on the same Groq endpoint and key. Daily quota errors, non-429 failures, streamed responses and publisher-funded requests are not retried or switched. The provider response and recovery event remain in the developer trace. No complete agent turn or previously executed tool is replayed. The pinned runtime already permits one approved invocation per peer per turn; the concierge instructs against retry after failure or refusal. Free-tier capacity is not guaranteed; large requests or other clients sharing the organization may still hit 429. The existing route tool compares actual snapshot closures, not hypothetical changes. Tests use mocked HTTP, not a real key. See [Groq rate limits](https://console.groq.com/docs/rate-limits) and [API reference](https://console.groq.com/docs/api-reference).

The canonical network is `floodveya.network.json`, with the `floodveya_assistant` front agent. Existing peer clients can continue to call the previous published network path. Existing deployment variable names and sponsored quota keys remain compatible to prevent quota resets.
