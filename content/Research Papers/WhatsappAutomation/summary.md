---
title: "Executive Summary: WhatsApp Automatic Reply System Using Meta Cloud API"
---
# Executive Summary: WhatsApp Automatic Reply System Using Meta Cloud API

This paper presents a browser-free, self-hosted, and asynchronous architecture for an automated WhatsApp reply system using Meta's official Cloud API. 

## Key Done Work
* **Browser-Free API Model:** Replaced fragile browser scraping (Selenium/Puppeteer) or unofficial libraries (Baileys) with Meta’s official Graph API v20+ endpoints.
* **Asynchronous Webhook Decoupling:** Implemented a FastAPI webhook server with an async Redis job queue to process messages out-of-band, allowing webhook handshakes to complete within 20 milliseconds and avoiding Meta's retry timeouts.
* **Per-User Context Store:** Managed unique sender contexts using a 10-message rolling window stored in Redis, with long-term auditing persisted to PostgreSQL for DPDPA 2023 compliance.
* **Secure Deduplication & Rate Limiting:** Implemented a Redis Set deduplication check to drop duplicate Meta deliveries (filtering out 8.7% of events) and enforced a token-bucket rate limit (10 messages/minute).

## Novelty & Contributions
1. **Zero-Dependency Self-Hosting:** Keeps all user credentials, tokens, and chat logs local on a private VPS, avoiding expensive third-party Business Solution Provider (BSP) fees (85–95% cost savings at <\$14/month).
2. **Robust Multi-Turn Context Isolation:** Resolves reference-dependent queries using a localized rolling context window combined with local/cloud LLM inference, achieving a 94% context accuracy and 100% reply success in real-world evaluations.
