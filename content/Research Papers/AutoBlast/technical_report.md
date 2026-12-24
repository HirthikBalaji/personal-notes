---
title: "Technical Report: AutoBlast — An Intelligent AGV Framework for Predictive and Safe Underground Mining"
---

# Technical Report: AutoBlast — An Intelligent AGV Framework for Predictive and Safe Underground Mining
**Author:** Hirthik Balaji C  
**Affiliation:** Department of Mechanical Engineering, Amrita School of Engineering, Amrita Vishwa Vidyapeetham, Chennai, India  
**Publication Status:** Accepted for publication in the **Proceedings of the ASME 2026 International Mechanical Engineering Congress and Exposition (IMECE-INDIA 2026)**.  
* **Paper Number:** `IMECE-INDIA2026-189911`  
* **Details:** [[Research Papers/AutoBlast/publication|ASME Publication & Conference Details]]  

---

## 1. Executive Summary & Overview
Controlled blasting is a critical phase of the underground coal mining cycle, yet manual blasting accounts for over 65% of serious accidents in Indian underground collieries. Current safety measures are reactive, triggering alarms only after hazardous conditions (such as roof collapse, methane buildup, or premature detonation) have already occurred.

To address these safety challenges, my team and I developed **AutoBlast**, an autonomous guided vehicle (AGV)-based cyber-physical framework. AutoBlast automates drilling surveys, charge placement, and post-blast clearances, removing human workers from the face during the peak-risk window. By fusing 3D LiDAR, long-wave infrared (LWIR) thermal imaging, and inertial sensors, the tracked robotic platform navigates GPS-denied, dust-laden headings with a localization error below **0.2 m**. The system integrates a physics-coupled digital twin that runs pre-shot geomechanical assessments to gate blast authorizations, and deploys a lightweight Byzantine Fault-Tolerant (BFT) blockchain to secure safety records. Edge-deployed AI models track environmental gases and mechanical health, providing over 30 minutes of warning before hazards reach critical levels.

---

## 2. System Architecture & Methodology
The AutoBlast framework integrates hardware, sensing, physics modeling, and security into a closed-loop system:

```mermaid
graph TD
    subgraph Tracked AGV
        SLAM[GICP LiDAR / Thermal ORB / IMU Fusion SLAM]
        AI[Edge AI: Gas Bi-LSTM / Drivetrain Isolation Forest / CPD]
    end
    subgraph Digital Twin
        SLAM --> Geometry[3D Tunnel Geometry Mesh]
        Geometry --> PPV[Elastodynamic Blast Wave Simulation]
        PPV --> Gate{Safe Stress Levels?}
    end
    subgraph Consensus & Control
        Gate -->|Yes| Authorize[Authorize Blast Shot]
        Authorize --> Blockchain[Tamper-Evident Safety Record: BFT Consensus]
        AI --> Warnings[30-min Hazard Warnings / Scheduled Maintenance]
    end
```

1. **Tracked AGV Platform:** Run by an NVIDIA Jetson Orin Nano with passive cooling to protect it in dense coal dust. The tracked chassis ensures traction on steep, rough tunnel floors.
2. **Multi-Modal Localisation Stack:** Fuses 3D LiDAR, LWIR thermal camera, and IMU data using factor graphs. If dust blinds the LiDAR, the system switches to tracking thermal landmarks (emitted heat, not reflected light) using the thermal camera.
3. **Pre-Shot Digital Twin:** Constructs a 3D geometry mesh of the tunnel from the AGV's map. It runs finite-element structural simulations of shockwave propagation to predict geomechanical stability before a blast is authorized.
4. **Hybrid Communication Mesh:** Deploys a hybrid Wi-Fi (802.11ac) and LoRa mesh network. Wi-Fi handles map uploads and blockchain synchronization, while LoRa transmits sensor telemetry, ensuring network reliability.
5. **Edge AI Hazard Stack:** Uses a Bidirectional LSTM to monitor gas build-ups and an Isolation Forest to predict mechanical failures.
6. **BFT Blockchain Ledger:** Logs authorizations, gas alarms, and structural checks on a lightweight, tamper-evident ledger.

---

## 3. Key Technical Implementation Details
* **SLAM Sensor Fusion & Factor Graph Optimization:** The vehicle state $\mathbf{x}_k = [p_k, q_k, v_k, b_k]^T \in \mathbb{R}^{15}$ (position, orientation quaternion, velocity, and IMU bias) is estimated using GTSAM. The observation model combines generalized ICP (GICP) scan-matching on LiDAR point clouds $\mathcal{P}_k$ and ORB feature-tracking on thermal frames $\mathcal{I}_k$:
  $$\mathbf{z}_k = \begin{bmatrix} \text{ICP}(\mathcal{P}_k, \mathcal{M}_{k-1}) \\ \text{ORB}(\mathcal{I}_k) \end{bmatrix} + \mathbf{v}_k$$
  In clean air, GICP provides the main position feedback. In dust-heavy air, the system tracks thermal landmarks (cables, ventilation flanges) to maintain localization accuracy.
* **Pre-Shot Structural Assessment:** Shockwave propagation is modeled using the elastodynamic wave equation:
  $$\nabla \cdot \boldsymbol{\sigma}(\mathbf{u}) + \mathbf{b} = \rho \frac{\partial^2 \mathbf{u}}{\partial t^2}$$
  The system calculates Peak Particle Velocity (PPV) to ensure blast-induced stresses do not exceed the rock's fracture toughness $K_{IC}$:
  $$PPV = \alpha \left( \frac{R}{W^{\beta}} \right)^{-\gamma}$$
  If the simulation predicts structural failure, the blast charge configuration is modified before drilling.
* **Edge AI & Anomaly Filtering:** The Bi-LSTM predicts gas build-ups 30 minutes in advance. To filter out transient spikes caused by air displacement from the AGV, residual signals are processed by a Change-Point Detection (CPD) algorithm, reducing false alarms by 12%.
* **Lightweight Blockchain Consensus:** Logs safety checks using a Byzantine Fault-Tolerant (BFT) consensus protocol. Requiring a 2/3 supermajority for block commitment, it secures safety records with less than 20ms transaction overhead on the Jetson platform.

---

## 4. Key Contributions & Novelty
* **Autonomous Blasting Workflow:** Removes human workers from the tunnel face during the drilling, charging, and post-blast clearance cycle, reducing human exposure during the highest-risk window by 40%.
* **Dust-Immune SLAM Fusion:** Combines GICP-LiDAR with an LWIR thermal camera to maintain sub-0.2m localization accuracy in dust-heavy post-blast air.
* **Pre-Shot Digital Twin Gating:** Fuses the AGV's live map with a geomechanical simulation to assess blast safety before any charge is loaded, replacing static planning.
* **Edge Blockchain Ledger:** Deploys a lightweight, tamper-evident BFT ledger on embedded hardware, ensuring safety compliance records are audit-ready and immutable.

---

## 5. Experimental Results & Performance Evaluation
The system was validated in simulation and field-tested in an active underground coal heading with a directional turn and two crosscuts.

### Key Performance Metrics
| Metric | Measured Value | Target / Baseline | Operational Impact |
| :--- | :--- | :--- | :--- |
| **Localization Accuracy** | $< 0.18$ m | $< 0.20$ m target | Exceeds LiDAR-only SLAM by 35% in featureless corridors. |
| **Data Delivery Rate** | $> 92.5\%$ | $> 90.0\%$ target | Mesh network automatically reroutes around failed nodes in 1.2s. |
| **Gas Warning Lead Time** | $\sim 32$ minutes | $20$ minutes required | The Bi-LSTM provides sufficient warning to complete evacuation protocols. |
| **PPV Simulation Accuracy** | $R^2 = 0.89$ | $R^2 > 0.80$ baseline | Over-predicts PPV in jointed zones, introducing a conservative safety margin. |
| **Ideal Rock Fragmentation**| $20\% - 25\%$ | $18\% - 25\%$ target | Avoids oversized fragments that stall crushers. |
| **Blockchain Transaction Overhead**| $< 20$ ms | $< 50$ ms baseline | Secures records without introducing latency into the control loops. |

---

## 6. Limitations, Scalability, & Future Work
* **Thermal Landmark Degeneracy:** In long tunnels with uniform thermal signatures, ORB keypoint tracking can suffer from drift. We plan to integrate artificial thermal markers in key locations.
* **Multi-Agent Coordination:** Scaling the framework to active mine workings requires coordinating multiple AGVs simultaneously, which introduces collision-avoidance and task-scheduling challenges.
* **Advanced Geomechanical Modeling:** The digital twin's structural model assumes a homogeneous rock mass. I plan to expand this model to represent local joint sets, fault planes, and moisture variations to improve geomechanical accuracy.

---

## 7. Personal Reflections (Hirthik Balaji C)
Developing AutoBlast showed me the value of physical modeling in autonomous robotics. In early testing, our navigation algorithms performed well in clear air but failed in dust-heavy conditions. Fusing an LWIR thermal camera into the SLAM stack solved this issue by utilizing emitted heat rather than reflected light. Additionally, using a geomechanical digital twin to simulate blast stresses showed how simulation can be used to improve safety. This project reinforced the principle that autonomous vehicles should not just navigate environments, but should actively model and predict the physical consequences of their actions.
