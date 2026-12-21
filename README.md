<p align="center"><img src="docs/assets/readme-v3/hero.svg" width="100%" alt="FloodVeya — disaster response coordination practice platform"></p>

<h1 align="center">FloodVeya</h1>
<p align="center"><em>Real-time disaster response and rescue coordination.</em></p>
<p align="center"><strong>From an offline SOS to a human-confirmed response.</strong></p>

<p align="center">
  <a href="https://floodveya-response.vercel.app/"><strong>Open the live exercise</strong></a> ·
  <a href="https://drive.google.com/file/d/1Or-HNaM6qcOcM99AqurR5W7DsMm9QQcV/view?usp=drive_link">Watch the demo</a> ·
  <a href="https://floodveya-agentic-desk.vercel.app/">Agentic Desk</a> ·
  <a href="https://floodveya-voice-guide.vercel.app/">Meet ARIA</a>
</p>

> **Practice platform.** Exercise incidents and outcomes are synthetic. FloodVeya is not an operational emergency dispatch service.

## The problem

When connectivity is unreliable and resources are limited, a response team needs a shared view of reports, available units and shelter capacity. FloodVeya explores that coordination workflow in a synthetic exercise.

## The workflow

1. **Report** — A citizen submits an exercise SOS, including while offline.
2. **Review** — A coordinator compares priority, route availability and unit fit.
3. **Confirm** — A human approves an eligible dispatch.
4. **Track** — Responders record progress and shelter operators manage capacity.
5. **Inspect** — Analysts review exercise evidence.

![FloodVeya response lifecycle](docs/assets/floodveya-lifecycle.svg)

## Product paths

| Experience | What to explore |
| --- | --- |
| [Live exercise](https://floodveya-response.vercel.app/) | Citizen reporting, coordination and response roles |
| [Agentic Desk](https://floodveya-agentic-desk.vercel.app/) | Public evidence and optional live provider testing |
| [ARIA guide](https://floodveya-voice-guide.vercel.app/) | Voice-guided project documentation |

Live AI testing in Agentic Desk requires a compatible provider key. Public evidence and the ARIA guide do not require a visitor key.

## System overview

![FloodVeya system architecture](docs/assets/floodveya-system-architecture.svg)

The frontend uses React and TypeScript with a browser outbox for offline reports. The Java Spring Boot backend uses PostgreSQL/PostGIS and deterministic coordination engines. Kafka and Redis are optional infrastructure paths.

## Run locally

The repository includes a Compose-based setup. See [Setup](docs/setup.md) for prerequisites and the complete startup sequence.

For the full walkthrough, competition evidence and engineering notes, see the [project guide](PROJECT_GUIDE.md), [demo guide](docs/demo.md) and [product showcase](docs/showcase.md).

## Builder and license

Created by [Manu Bhardwaj](https://github.com/Manu577228) · Solo developer · [MIT](LICENSE)
