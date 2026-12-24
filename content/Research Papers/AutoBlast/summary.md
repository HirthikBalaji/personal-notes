---
title: "Executive Summary: AutoBlast — An Intelligent AGV Framework for Underground Mining"
---

# Executive Summary: AutoBlast — An Intelligent AGV Framework for Underground Mining

This paper presents AutoBlast, an autonomous tracked robot (AGV)-based cyber-physical framework designed to automate the underground coal mine blasting cycle (survey, charge planning, and post-blast clearance), keeping personnel out of the highest-risk zones.

**Publication Status:** Accepted for publication in the **Proceedings of the ASME 2026 International Mechanical Engineering Congress and Exposition (IMECE-INDIA 2026)**.  
* **Paper ID:** `IMECE-INDIA2026-189911`  
* **Details:** [[Research Papers/AutoBlast/publication|ASME Publication & Conference Details]]

## Key Done Work
* **Tracked Robotic Platform:** Designed a tracked vehicle powered by an NVIDIA Jetson Orin Nano with passive cooling for dust-heavy environments.
* **Multi-Modal Localisation SLAM:** Combined 3D LiDAR, long-wave infrared (LWIR) thermal cameras, and IMUs using GTSAM factor graph optimization to achieve sub-0.2m localization error in featureless and dust-saturated tunnels.
* **Pre-Shot Digital Twin Simulation:** Implemented a finite-element structural simulation solving elastodynamic equations to predict Peak Particle Velocity (PPV) and fracture zones, gating blast authorizations.
* **Edge AI Hazard Stack:** Deployed a Bi-LSTM network for gas hazard prediction (32 min warning lead time), an Isolation Forest for drivetrain vibration anomalies, and Change-Point Detection (CPD) to filter false alarms.
* **Blockchain Security Registry:** Secured safety compliance records and authorizations using a lightweight Byzantine Fault-Tolerant (BFT) consensus protocol.

## Novelty & Contributions
1. **Anticipatory Blast Safety Loop:** Removes human workers from the heading front during the drilling-to-firing sequence, reducing peak-risk exposure by 40% (potentially cutting blast-related fatalities by 50%).
2. **Dust-Immune Visual-LiDAR SLAM:** Integrates LWIR thermal keypoint tracking to maintain localization when post-blast particulate loading blinds LiDAR sensors.
3. **Lightweight Edge Audit Ledger:** Secures safety authorizations and timestamps on an immutable, low-overhead (<20ms) BFT ledger on embedded hardware.
