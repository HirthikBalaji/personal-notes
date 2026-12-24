---
title: "Executive Summary: Cognitive Cyber-Physical-Human Framework for Deep-Level Coal Mines"
---

# Executive Summary: Cognitive Cyber-Physical-Human Framework for Deep-Level Coal Mines

This paper introduces a Cognitive Cyber-Physical-Human System (CPHS) that fuses atmospheric, geomechanical, and worker physiological data into a unified safety loop for deep-level underground coal mining.

**Publication Status:** Accepted for publication in the **Proceedings of the ASME 2026 International Mechanical Engineering Congress and Exposition (IMECE-INDIA 2026)**.  
* **Paper ID:** `IMECE-INDIA2026-189893`  
* **Details:** [[Research Papers/Human Cyber Physical System/publication|ASME Publication & Conference Details]]

## Key Done Work
* **Multi-Modal Data Acquisition:** Gathered environmental gas concentrations ($CH_4, CO, CO_2$), geomechanical displacement, and worker physiological metrics ($HR, RR, SpO_2$) via UWB localization.
* **Edge Denoising & Alerting:** Implemented Kalman filtering at edge gateways to filter signal noise from machinery, issuing haptic warnings directly to worker wearables within 20ms of anomaly detection.
* **Unified Risk Fusion ($R_t$):** Combined normalized sensor scores via z-score standardization into a dynamic Unified Risk Index ($R_t$).
* **Domain-Specific Intelligence:** Trained a Random Forest model for gas classification (94.2% accuracy), a BPNN for fatigue estimation, and a Physics-Informed Neural Network (PINN) for roof displacement ($R^2 = 0.966$).
* **Closed-Loop Feedback & Twin:** Rendered risk overlays on a 3D Digital Twin, enabling automated safety interventions (ventilation adjustments, machine interlocks, and evacuations).

## Novelty & Contributions
1. **Worker as a Physiological Node:** Incorporates user fatigue, blood oxygen, and heart rates directly into the hazard-mitigation control loop.
2. **Compound Risk Detection:** Successfully identifies and acts upon multi-hazard scenarios where individual variables are sub-threshold but collectively dangerous.
3. **Physics-Regularized Prediction:** Employs a PINN regularized by Navier-Cauchy elasticity equations, reducing physically impossible displacement predictions by 94%.
