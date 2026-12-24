# **Project-Based Evaluation (PBE) Proposal**
## **23RAI313 – IoT & Automation**  
**Academic Year: 2024–25**

---
### **1. Project Title**

**Virtual Water Metering & Aquifer Digital Twin for Agricultural Pump Fleets using Non-Invasive Electrical Signature Analysis**

---
### **2. Team Details**
| Roll No. | Name             | Primary Role                                                      |
| -------- | ---------------- | ----------------------------------------------------------------- |
| RAI24056 | Hirthik Balaji C | **Team Lead / Edge Firmware & IoT Cloud Integration**             |
| RAI24053 | Anandhappriya S  | **Physics-Informed ML / Digital Twin (JAX PDE + Adjoint)**        |
| RAI24031 | Sadhana B        | **Cloud Architecture / AWS Serverless + LocalStack + Cedar Auth** |
| RAI24056 | Hirthik Balaji C | **Simulation & Benchmarking / Synthetic District Generator**      |

> *All members will cross-train on every module to defend the full stack during evaluation.*

---

### **3. Problem Statement**
India extracts **250+ billion m³/yr** of groundwater (world’s highest) through **30M+ agricultural borewells**.  
- **No physical water meters** (₹25–35K each, fouling, bypass risk).  
- **Flat power subsidies (₹0–1/kWh)** → 10–14 hr continuous pumping → aquifer collapse + transformer burnouts.  
- **State piezometers spaced 20–50 km** → cannot resolve localized cones of depression (50–300 m) that dewater drinking wells in hours.  

**Core Challenge:** *How to meter water, monitor aquifer health, and incentivize conservation at fleet scale—without touching water, cutting pipes, or downhole wiring?*

---

### **4. Objectives**
| #   | Objective                                                                                                                                         | PBE Theme Mapping                           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| 1   | Design **Node G** ($18 ESP32-S3 DIN-rail clamp node) for 1 Hz electrical telemetry (V, I, PF, kW, Hz) + 4 kHz startup transient capture           | **Sensors & Controllers**                   |
| 2   | Develop **Pump Heartbeat Inference (PHI)**: Hierarchical Bayesian slip model → virtual flow meter (1.32% MAPE) + virtual piezometer (0.60 m RMSE) | **Industrial AI / Predictive Maintenance**  |
| 3   | Implement **Opportunistic Pumping Tests (OPT)**: Convert routine start/stops into Cooper–Jacob aquifer parameter estimates (T, S)                 | **Condition Monitoring**                    |
| 4   | Build **Fleet Aquifer Twin (FAT)**: 2D unconfined PDE in differentiable JAX (float64) with ES-MDA assimilation                                    | **Digital Twin / Industry 4.0**             |
| 5   | Derive **Marginal Externality Pricing (MEP)**: Single backward adjoint pass → per-well marginal drawdown damage (λᵢ)                              | **Sustainable Automation / Optimization**   |
| 6   | Deploy **Edge-to-Cloud Stack** on AWS Free Tier (ap-south-1) + **100% offline LocalStack** replica with Cedar zero-trust auth                     | **SCADA/HMI → MES/ERP / Cloud Integration** |
| 7   | Deliver **Multilingual Farmer Advisory** (Hindi, Punjabi, Gujarati, Telugu, Tamil, English) via Amazon Bedrock + SMS/WhatsApp                     | **Human-in-the-Loop / Decision Support**    |

---

### **5. Methodology & Technical Approach**

#### **Layer 1 – Edge (Node G Firmware)**
- ESP32-S3 + split-core CT clamps (3-phase) + isolated voltage dividers  
- 1 Hz MQTT telemetry (TLS) + 4 kHz burst capture on motor startup (riser-fill signature)  
- HMAC-SHA256 signed payloads, OTA updates, watchdog + brownout recovery  
#### **Layer 2 – Cloud / Simulation (AWS Serverless + LocalStack)**
| Component | Technology | Function |
|-----------|------------|----------|
| Ingest | AWS IoT Core → Lambda (PHI) | Slip inversion, flow & static water level estimation |
| Burst Processing | S3 → Lambda (Piezometer) | 4 kHz ramp → water table depth via physics-based fill model |
| Aquifer Twin | Lambda/Fargate (JAX PDE) | 2D unconfined Boussinesq eq., ES-MDA assimilation, adjoint MEP |
| Advisory | Amazon Bedrock (Claude 3.5 / Titan) | Multilingual SMS/WhatsApp cards + DBT bonus calculation |
| Governance | AWS Cedar | Declarative policies: DISCOM, Hydrologist, Panchayat, Farmer |
| Ledger | S3 Object Lock | Immutable SHA-256 settlement blocks for audit |

#### **Layer 3 – Applications**
- **DISCOM Console**: Cone stress rostering, feeder-level payouts, transformer health  
- **Farmer Lite View**: SMS/WhatsApp in 6 languages, crop health (NDVI), bonus tracking  
- **Panchayat Dashboard**: Public aquifer water balance, recharge prioritization  

---

### **6. Tools, Platforms & Datasets**
| Category | Tools / Sources |
|----------|-----------------|
| **Edge Firmware** | ESP-IDF (C), FreeRTOS, mbedTLS, Unity/CMock test harness |
| **Physics/ML** | JAX (float64), NumPyro (HMC), SciPy, xarray |
| **Cloud/Infra** | AWS SAM (CloudFormation), LocalStack, Docker Compose, AWS Cedar CLI |
| **API/Frontend** | FastAPI, Pydantic, HTMX + Tailwind (server-rendered, no heavy SPA) |
| **Simulation** | Synthetic district generator (20×20 km, 500 heterogeneous wells, synthetic geology) |
| **Benchmarking** | 42-test pytest suite (CI/CD), automated `bench/RESULTS.md` generation |
| **Datasets** | Synthetic ground truth (known T, S, K fields), satellite NDVI (mock), Census village points |

---

### **7. Expected Outcomes & Deliverables**
| Deliverable | Description | Evaluation Artifact |
|-------------|-------------|---------------------|
| **Node G Firmware** | ESP32-S3 binary + test report (unit + integration) | GitHub `firmware/` + CI logs |
| **PHI/OPT/FAT/MEP Modules** | Python packages with typed APIs, docstrings, benchmarks | `phi/`, `opt/`, `fat/`, `mep/` + `bench/RESULTS.md` |
| **AWS SAM Template** | `template.yaml` (IoT Core, Lambda, DynamoDB, S3, EventBridge, API GW, Bedrock, Cedar) | `aws/template.yaml` + `sam validate` |
| **LocalStack Replica** | `docker-compose.aws.yml` + `localstack_setup.sh` (zero-cost offline stack) | `docker compose up -d` → all 42 tests pass |
| **Interactive Console** | DISCOM web UI + Farmer SMS simulator + Panchayat view | `uv run uvicorn api.service:app` → `localhost:8000/discom/console` |
| **Documentation** | Architecture, AWS usage, limitations, prior art, demo video script | `docs/` (8 markdown files) |
| **Demo Video** | 3-min walkthrough (Criterion 05) | Recorded MP4 + `DEMO_VIDEO_SCRIPT.md` |

---

### **8. Timeline (12 Weeks)**

| Week | Milestone |
|------|-----------|
| 1–2 | Requirements freeze, architecture review, synthetic district generator v1 |
| 3–4 | Node G firmware (1 Hz + 4 kHz), MQTT ingest, LocalStack IoT Core bring-up |
| 5–6 | PHI module (hierarchical Bayes + slip), virtual flow & piezometer benchmarks |
| 7–8 | OPT (Cooper–Jacob inversion), FAT (JAX PDE + ES-MDA), MEP (adjoint pass) |
| 9 | Cedar policies, Bedrock agent (multilingual prompts), S3 Object Lock ledger |
| 10 | FastAPI services, DISCOM console, Farmer lite view, Panchayat dashboard |
| 11 | End-to-end integration test (42/42), benchmark report, demo video shoot |
| 12 | Final documentation, faculty dry-run, submission package |

---
### **9. Innovation & Research Potential**
- **First-of-kind**: Virtual piezometer from 4 kHz electrical startup transient (no downhole sensor)  
- **Differentiable PDE + Adjoint** for marginal externality pricing at watershed scale (ms/well)  
- **Cedar-governed** multi-stakeholder authorization (DISCOM ↔ Panchayat ↔ Farmer)  
- **Publication targets**: *IEEE IoT Journal*, *Water Resources Research*, *Applied Energy*  
- **Patentable**: Non-invasive virtual water metering method + opportunistic aquifer testing from pump transients  

---

### **10. Feasibility & Risk Mitigation**
| Risk                           | Mitigation                                                                   |
| ------------------------------ | ---------------------------------------------------------------------------- |
| Hardware procurement delay     | Full simulation mode (synthetic telemetry generator) runs 100% offline       |
| AWS credits unavailable        | LocalStack replica validated for all 42 tests; no cloud account needed       |
| PDE numerical instability      | JAX float64 + implicit time-stepping; synthetic truth for regression testing |
| Multilingual LLM hallucination | Structured prompt templates + few-shot examples + NDVI verification gate     |

---

