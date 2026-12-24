---
title: "Technical Report: Cognitive Cyber-Physical-Human Framework for Proactive Environmental Intelligence and Spatio-Temporal Risk Mapping in Deep-Level Coal Mines"
---

# Technical Report: Cognitive Cyber-Physical-Human Framework for Proactive Environmental Intelligence and Spatio-Temporal Risk Mapping in Deep-Level Coal Mines
**Author:** Hirthik Balaji C  
**Affiliation:** Department of Mechanical Engineering, Amrita School of Engineering, Amrita Vishwa Vidyapeetham, Chennai, India  
**Publication Status:** Accepted for publication in the **Proceedings of the ASME 2026 International Mechanical Engineering Congress and Exposition (IMECE-INDIA 2026)**.  
* **Paper Number:** `IMECE-INDIA2026-189893`  
* **Details:** [[Research Papers/Human Cyber Physical System/publication|ASME Publication & Conference Details]]  

---

## 1. Executive Summary & Overview
Underground coal mines present complex industrial environments where geomechanical, atmospheric, and physiological hazards occur in parallel. Conventional safety systems are siloed and reactive, monitoring variables independently and triggering alarms only when individual thresholds are crossed. These systems miss compound risks: for example, a situation where methane levels, roof displacement, and worker fatigue are all slightly elevated but remain below their individual alarm limits.

To address these limitations, my team and I designed a **Cognitive Cyber-Physical-Human System (CPHS)** that integrates the worker as an active physiological node in the safety loop. Fusing distributed gas sensors, wearable biosensors, and structural displacement transducers, our hierarchical edge-processing architecture generates a continuously updated, unified risk index ($R_t$). Validated against a high-fidelity MATLAB/Simulink mine simulation, the system achieved a **20 ms end-to-end alert latency**, **94.2% atmospheric hazard classification accuracy** via a Random Forest model, and predicted roof displacement with an **$R^2$ of 0.966** using a Physics-Informed Neural Network (PINN). These results demonstrate a transition from reactive incident logging to predictive, integrated safety management.

---

## 2. System Architecture & Methodology
The CPHS is organized into a five-layer hierarchical architecture:

```mermaid
graph TD
    subgraph Perception
        Sensors[Wearables HR/RR/SpO2, Gas Sensors, Displacement, UWB]
    end
    subgraph Edge Layer
        Sensors --> Kalman[Kalman Noise Rejection]
        Kalman --> LocalCheck{Baseline Exceedance?}
        LocalCheck -->|Yes| Alert[Haptic Alert to Wearable <20ms]
    end
    subgraph Intelligence
        Kalman --> BPNN[BPNN: Fatigue Estimation]
        Kalman --> RF[Random Forest: Gas Hazard]
        Kalman --> PINN[PINN: Elastic Geomechanics]
    end
    subgraph Feedback & Twin
        BPNN & RF & PINN --> Fusion[Z-Score Risk Fusion: R_t]
        Fusion --> Twin[3D Digital Twin Risk Maps]
        Twin --> Actions[Coordinated Intervention: Ventilation, Interlocks, Warnings]
    end
    subgraph Cognitive Learning
        Actions --> RL[Reinforcement Learning Weight Update]
        RL --> Fusion
    end
```

1. **Perception Layer:** Gathers physiological data (Heart Rate, Respiratory Rate, $SpO_2$), gas concentrations ($CH_4$, $CO$, $CO_2$), geomechanical strain, and worker coordinates using Ultra-Wideband (UWB) tracking.
2. **Edge Gateway Layer:** Edge gateways deploy discrete-time Kalman filters to denounce raw sensor signals. The gateway handles local safety checks; if a signal deviates from its baseline, a local haptic warning is sent to the worker's wearable within 20ms, bypassing cloud dependencies.
3. **Intelligence Layer:** 
   * A **Backpropagation Neural Network (BPNN)** estimates worker fatigue.
   * A **Random Forest (RF)** classifier flags atmospheric hazards.
   * A **Physics-Informed Neural Network (PINN)** predicts geomechanical stability, constrained by elastic equilibrium equations.
4. **Feedback & 3D Digital Twin Layer:** Aggregates risk scores into a 3D visual model of the mine. If the risk index crosses a threshold, the system automates ventilation changes and machine interlocks.
5. **Cognitive Learning Layer:** Refines the system over time. It compares the outcomes of safety interventions against predictions, updating model weights using reinforcement learning.

---

## 3. Key Technical Implementation Details
* **Multi-Modal Risk Fusion Formulation:** To combine different measurements (such as methane percentages, heart rates, and millimeters of displacement), the system standardizes incoming data using rolling z-score normalization:
  $$z = \frac{x - \mu}{\sigma}$$
  The normalized scores are then combined into a Unified Risk Index ($R_t$):
  $$R_t = w_1 \cdot H_{atm} + w_2 \cdot \delta_{geo} + w_3 \cdot \Phi_{phys}$$
  Where $w_i$ are weights dynamically calibrated by the cognitive learning layer.
* **Physics-Informed Ground Prediction:** Standard data-driven models can generate geomechanically impossible predictions under compressive load. Our PINN resolves this by incorporating the 1D Navier-Cauchy elastic equilibrium equation into the training loss:
  $$\mathcal{L}_{phys} = \left\| E \frac{\partial^2 \hat{u}}{\partial x^2} + \rho g \right\|^2$$
  $$\mathcal{L} = \mathcal{L}_{data} + \lambda \mathcal{L}_{phys}$$
  This physics penalty ensures that predicted displacements ($\hat{u}$) remain consistent with rock mass properties.
* **Kalman Filtering on the Edge:** Gateway nodes run real-time state estimation to filter out powerline and machine vibration noise before enqueuing data to the intelligence models:
  $$\mathbf{x}_{t|t-1} = A\mathbf{x}_{t-1} + B\mathbf{u}_t$$
  $$\hat{\mathbf{x}}_t = \mathbf{x}_{t|t-1} + K_t(\mathbf{y}_t - C\mathbf{x}_{t|t-1})$$

---

## 4. Key Contributions & Novelty
* **Unified Risk Index ($R_t$):** Fuses geomechanical, atmospheric, and physiological states into a single metric calculated at the edge, catching compound safety risks that siloed monitoring ignores.
* **Physiological Safety Integration:** Integrates the worker as an active node in the safety loop. Wearable biosensor data is used to trigger operational changes, such as adjusting ventilation or scheduling crew rotations.
* **Physics-Constrained Geomechanical Modeling:** Employs a PINN to ensure geomechanical forecasts are physically consistent with elastic equilibrium equations, reducing physically implausible predictions by 94% and improving prediction accuracy.

---

## 5. Experimental Results & Performance Evaluation
The framework was validated using a high-fidelity MATLAB R2024b/Simulink simulation of a deep longwall mine under realistic loading and atmospheric conditions.

### Key Performance Metrics
| Subsystem / Model | Metric | Measured Value | Operational Impact |
| :--- | :--- | :--- | :--- |
| **Edge Gateway** | Alert Latency | 20 ms (mean) | 10x improvement over cloud-routed systems; alerts are sent even under network failure. |
| **Random Forest (RF)** | Gas Hazard Classification | 94.2% Accuracy, 95.3% Recall | Detects methane leaks at 87% LEL, providing an early warning before explosive limits are reached. |
| **PINN (Navier-Cauchy)**| Roof Displacement | $R^2 = 0.966$ | Predicts roof failure 18 minutes before collapse (compared to 0 minutes for threshold systems). |
| **Integrated System** | Compound Detection | Successful trigger of $R_t$ | Triggers alerts under simultaneous sub-threshold events (modest gas + modest stress + fatigued worker). |

---

## 6. Limitations, Scalability, & Future Work
* **Sensor Calibration Drift:** Wearable biosensors and electrochemical gas sensors suffer from drift under underground conditions (high humidity, dust, and temperature). This requires self-calibrating algorithms.
* **Computational Cost at the Edge:** Training and running PINNs on edge devices is computationally demanding. We need to optimize these models for low-power edge deployment.
* **5G Integration:** Future work will integrate 5G millimeter-wave communications to handle high-density sensor arrays and reduce latency.
* **Robotic Response Agents:** I plan to explore integrating autonomous robotic response units that can navigate to high-risk zones flagged by the system to perform safety checks or adjust ventilation dampers remotely.

---

## 7. Personal Reflections (Hirthik Balaji C)
This project taught me that safety is an emergent property of the entire system, not just a property of individual components. Building separate, highly accurate models for gas sensing and structural deformation is of limited use if the human worker remains a passive, unmonitored variable. Fusing physiological biosensors into the control loop showed me how cyber-physical systems can cooperate with humans to improve safety. Additionally, constraining our machine learning models with physical laws (using the Navier-Cauchy equations in our PINN) proved to be an elegant way to resolve the overfitting and lack of extrapolation common in purely data-driven models.
