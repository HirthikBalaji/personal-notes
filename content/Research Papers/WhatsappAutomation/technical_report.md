---
title: "Technical Report: WhatsApp Automatic Reply System Using Meta Cloud API"
---
# Technical Report: WhatsApp Automatic Reply System Using Meta Cloud API
**Author:** Hirthik Balaji C  
**Affiliation:** Department of Robotics and Artificial Intelligence, Amrita School of Engineering, Amrita Vishwa Vidyapeetham, Chennai, India  

---

## 1. Executive Summary & Overview
In modern communication, WhatsApp is the dominant platform with a 98% message open rate. However, automation systems in research and industry have traditionally relied on fragile browser-session emulation (e.g., Selenium, Puppeteer, Baileys, WA-Web.js) that violates Meta's Terms of Service and frequently breaks due to client-side DOM updates. 

To resolve these reliability and compliance challenges, I designed and implemented a production-grade, fully programmatic, browser-free, and self-hosted WhatsApp automatic reply system built on Meta’s official **WhatsApp Cloud API (Graph API v20+)**. The system processes inbound messages via a FastAPI webhook, enqueues them in a Redis-backed job queue, retrieves per-user conversation histories from Redis/PostgreSQL, runs them through local or cloud-based Large Language Models (LLMs), and replies programmatically. Evaluated over 50 unique senders and 312 message exchanges, the system achieved a 100% reply success rate, a 1.8-second median latency, and 94% multi-turn context accuracy, all while maintaining complete data sovereignty and operating at under $14/month.

---

## 2. System Architecture & Component Design
The system is built as a containerized microservice architecture using Docker Compose, consisting of five loosely coupled layers:

1. **Meta Cloud API Gateway:** Operates as a bidirectional HTTPS gateway. Inbound user messages are pushed to the webhook server, and outbound replies are dispatched via REST API calls over TLS.
2. **FastAPI Webhook Server:** A high-performance async Python server. It verifies incoming signature headers (`X-Hub-Signature-256`) using HMAC-SHA256, deduplicates messages using Redis, enqueues jobs, and immediately returns a synchronous `HTTP 200 OK` response.
3. **Redis Message Queue & Context Store:** Decouples the API from message execution. It acts as a FIFO queue (using `LPUSH`/`BRPOP`) and manages hot conversation histories as JSON-serialized hashes (`conv:{phone_number}`) with a 24-hour Time-To-Live (TTL).
4. **LLM Inference Engine:** A pluggable inference module. It runs locally using Ollama (serving quantized Llama 3.1 8B) or communicates with cloud APIs (e.g., OpenAI's GPT-4o-mini).
5. **Reply Sender:** Issues HTTPS POST requests with Bearer tokens to Meta's endpoints. It applies exponential back-off retries and per-number token-bucket rate limits (10 messages per minute) to ensure compliance.

```mermaid
graph TD
    User[WhatsApp User] <-->|HTTPS REST / Webhooks| Meta[Meta Graph API Gateway]
    Meta <-->|OAuth 2.0 Webhook POST / Reply| Webhook[FastAPI Webhook Server]
    Webhook -->|Signature HMAC Verification| Verify{Valid Signature?}
    Verify -->|No| Reject[Drop/403]
    Verify -->|Yes| Deduplicate{Seen Msg ID?}
    Deduplicate -->|Yes| Ignore[Silently Drop]
    Deduplicate -->|No| RedisQueue[Redis FIFO Queue: LPUSH]
    RedisQueue -->|Dequeue: BRPOP| Worker[Background Worker]
    Worker -->|Query / Save Context| Context[Redis Hash + PostgreSQL]
    Worker -->|Context Prompt| LLM[LLM Engine: Ollama / OpenAI]
    LLM -->|Generated Reply| Worker
    Worker -->|POST HTTP Request| Meta
```

---

## 3. Key Technical Implementation Details
* **FastAPI Verification & Security:** Webhook requests are verified using:
  $$\text{HMAC-SHA256}(\text{App Secret}, \text{Request Body})$$
  This protects the system against spoofing. Access tokens are injected securely via Docker secrets rather than hardcoded environment variables.
* **Deduplication:** A Redis Set with a 24-hour TTL tracks processed message IDs:
  ```python
  if r.sismember('seen_ids', msg_id):
      return {'status': 'duplicate'}
  r.sadd('seen_ids', msg_id)
  r.expire('seen_ids', 86400)
  ```
  This filtered 27 duplicate events (8.7% of all requests) triggered by Meta's retry policy, preventing duplicate AI replies.
* **Rolling-Window Context:** Per-user contexts are limited to a rolling window of 10 messages to limit token usage and keep LLM inputs highly relevant.
* **Asynchronous Decoupling:** Decoupling enqueues and dequeues allows the FastAPI server to acknowledge webhooks within 20 milliseconds, avoiding the 20-second timeout penalty enforced by Meta's infrastructure.
* **Analytical Persistence:** While Redis manages hot state, a PostgreSQL database asynchronously persists all conversational data to support compliance audits under India's Digital Personal Data Protection Act (DPDPA) 2023 and GDPR.

---

## 4. Key Contributions & Novelty
* **100% Browser-Free Architecture:** Eliminates the use of headless browsers, session hijack risks, and fragility associated with DOM scraping.
* **Asynchronous Webhook Decoupling:** Implements an async job processing loop that ensures API response times stay under 20ms, preventing duplicate request loops from Meta.
* **Full Data Sovereignty & Isolation:** Unlike commercial BSP middlewares (e.g., Twilio) that route message content through external servers, my self-hosted setup keeps all user credentials, message contents, and logs stored locally on an encrypted private VPS.
* **Low-Compute Cost Efficiency:** Proves that a complete, robust, multi-turn AI chatbot serving up to 500 active users can run at only \$8–\$14 per month (using Hetzner CX22 or DigitalOcean), cutting infrastructure expenses by 85–95% compared to commercial third-party platforms.

---

## 5. Experimental Results & Performance Evaluation
A live evaluation was conducted with a test WhatsApp Business Account involving 50 unique senders (students and faculty at Amrita School of Engineering, Chennai) and 312 message exchanges, utilizing a local NVIDIA RTX 3070 workstation running a Llama 3.1 8B model via Ollama.

| Metric | Measured Value |
| :--- | :--- |
| **Reply Success Rate** | 100% (312/312 messages delivered successfully) |
| **Median Latency (p50)** | 1.8 seconds |
| **Tail Latency (p95)** | 4.2 seconds (due to local GPU queue congestion) |
| **Context Accuracy (3-turn)** | 94% correct antecedent resolution |
| **Duplicate Webhook Suppression** | 27 duplicate deliveries successfully dropped |
| **Rate-limit Violations** | 0 violations (enforced via token-bucket) |

*The 3 context failures occurred when conversations exceeded 10 turns, which caused historical details to be evicted from the active rolling window.*

---

## 6. Limitations, Scalability, & Future Work
* **Business-Initiated Constraints:** outbound messages outside the 24-hour customer window require Meta-approved template messages and incur small fees. This is a Meta platform restriction.
* **Context Eviction:** A simple 10-message rolling window can drop important information in long conversations. Future iterations will replace this with **Summarization-based Compression**, where older segments are summarized and prepended to the prompt as a persistent meta-context.
* **Multimodal Support:** Webhooks need to be expanded to process image, audio, and PDF attachments.
* **Hardened Deduplication:** The current in-memory Redis Set is not persistent. Migrating this deduplication check to a primary key index on the PostgreSQL database will harden the system against container restarts.

---

## 7. Personal Reflections (Hirthik Balaji C)
This project taught me the importance of asynchronous decoupling in public API gateways. In early prototypes, calling the LLM directly within the webhook request handler caused API timeouts under high load, which triggered Meta's retry mechanism and led to a cascade of duplicate messages. Moving to a Redis-based FIFO queue resolved this issue immediately and proved that designing for stateless horizontal scalability is essential for production messaging backends. Additionally, executing LLM inference locally on consumer hardware showed that high-accuracy, private conversational agents are fully viability without relying on expensive, third-party cloud APIs.
