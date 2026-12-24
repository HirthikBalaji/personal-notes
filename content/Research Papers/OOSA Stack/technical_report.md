---
title: "Technical Report: OOSA-Stack — A Federated, Edge-AI Enabled IoT Stack for Resource-Constrained Precision Organic Agriculture"
---

# Technical Report: OOSA-Stack — A Federated, Edge-AI Enabled IoT Stack for Resource-Constrained Precision Organic Agriculture
**Author:** Hirthik Balaji C  
**Affiliation:** Department of Mechanical Engineering, Amrita School of Engineering, Amrita Vishwa Vidyapeetham, Chennai, India  

---

## 1. Executive Summary & Overview
Smallholder farming systems, particularly in the organic sector, are highly vulnerable to environmental variability, strict compliance requirements, high sensor failure rates under harsh weather conditions, and poor rural network connectivity. Traditional precision agriculture architectures rely heavily on sending raw sensor telemetry to centralized cloud servers (e.g., AWS, ThingSpeak) via expensive, high-bandwidth cellular links, which is both financially and technically impractical for smallholders.

To address these limitations, we designed and implemented the **Organic-Optimized Smart Agriculture Stack (OOSA-Stack)**, an integrated edge-fog-cloud system architecture. OOSA-Stack implements:
1. A recycled, high-density polyethylene (HDPE) physical node enclosure that cuts sensor failures from 22% to 7%.
2. An on-device 8-bit quantized Gated Recurrent Unit (GRU) model for local, offline soil moisture predictions (RMSE of 0.0049; latency of 41 ms; power consumption of 495 mW).
3. An adaptive MQTT-LoRa/NB-IoT hybrid network layer that dynamically shifts carriers when path loss exceeds a threshold, keeping the packet delivery ratio (PDR) above 94% over 12 km.
4. A cooperative cost-sharing deployment scheme that lowers the amortized gateway and setup cost per farmer to under 200 INR.
5. A privacy-preserving federated learning (FedAvg) pipeline that converges to 89.2% accuracy for plant disease classification under highly skewed Non-IID Dirichlet distributions ($\alpha=0.5$) and 20% client straggler dropout rates.

---

## 2. System Architecture & Methodology
The OOSA-Stack is structured as a five-layer network architecture designed to distribute computation, communication, and security tasks:

```mermaid
graph TD
    subgraph perception_layer ["Perception Layer (Hardware)"]
        S1[YL-69 Soil Moisture] --> C[ESP32 / Pi Zero W]
        S2[DHT22 Temp/Humid] --> C
        S3[TSL2561 Light] --> C
        C --> Enclosure[HDPE Weatherproof Enclosure]
    end
    subgraph edge_compute_layer ["Edge Compute Layer (TinyML)"]
        C --> Calib[Local Sensor Calibration]
        Calib --> GRU[8-bit Quantized GRU Model]
        GRU --> Decision[Irrigation Necessity Predictor]
    end
    subgraph communication_layer ["Adaptive Network Layer"]
        Decision --> Channel[Channel Quality Estimator]
        Channel -->|"RSSI > -137dBm"| LoRa[LoRaWAN Gateway]
        Channel -->|"RSSI <= -137dBm"| NBIoT[Cellular NB-IoT Handoff]
    end
    subgraph fog_layer ["Fog/Cooperative Gateway Layer"]
        LoRa --> Broker[Mosquitto MQTT Broker]
        NBIoT --> Broker
        Broker --> FL[Local FedAvg Parameter Server]
    end
    subgraph cloud_app_layer ["Cloud & Application Layer"]
        FL -->|Encrypted Weights| Cloud[AWS / ThingSpeak Cloud]
        Cloud --> Dashboard[Multilingual Mobile App]
    end
```

### Federated Weight Exchange Protocol:
Under resource constraints, nodes share parameters using compressed gradients over LoRa/NB-IoT networks, handling offline stragglers seamlessly:

```mermaid
sequenceDiagram
    autonumber
    participant Server as "Fog Gateway (FedAvg Server)"
    participant Node1 as "Edge Client Node 1 (HIL Testbed Client)"
    participant Node2 as "Edge Client Node 2 (HIL Testbed Client)"
    participant Node3 as "Edge Client Node 3 (Straggler/Offline)"
    
    Note over Server, Node3: Round k Initialization
    Server->>Node1: Broadcast Global Weights w^k via LoRa
    Server->>Node2: Broadcast Global Weights w^k via LoRa
    Server->>Node3: Broadcast Global Weights w^k (Fails / Straggler)
    
    Note over Node1: Local Stochastic Gradient Descent
    Note over Node2: Local Stochastic Gradient Descent
    
    Note over Node1, Node2: 1-bit Stochastic Gradient Quantization (SGQ)
    Node1->>Server: Upload Compressed Weights w_1^{k+1} via LoRa (Success)
    Node2->>Server: Upload Compressed Weights w_2^{k+1} via NB-IoT (Success)
    
    Note over Server: Server waits for timeout T_round
    Note over Server: Straggler Node 3 drops out (20% dropout rate)
    Server->>Server: Aggregate Participating Nodes: w^{k+1} = sum(w_i^{k+1})
    Note over Server, Node2: Round k+1 Weight Synchronization
```

---

## 3. Key Technical & Mathematical Implementation Details

### A. Soil Water Potential (SWP) Sensor Calibration
Direct soil moisture readings fluctuate based on ambient temperature and composition. We implement a local correction algorithm on the edge node. Given the raw resistance $R_s$ and current soil temperature $T$ (°C), the Soil Water Potential ($SWP$, in kPa) is computed via:
$$R_{s} = \frac{V_{r}}{1 + V_{r}}$$
$$SWP = 7.407 \cdot \left[ \frac{R_{s}}{1 - 0.018(T - 21)} \right] - 3.704$$
where $V_r$ is the voltage ratio measured across the sensor's reference resistor.

### B. Gated Recurrent Unit (GRU) Model
We model soil moisture prediction as a sequence learning problem. Given an input sequence $x_t = [SWP_t, T_t, Light_t]^T$, the GRU updates its hidden state $h_t$ using the following gating mechanisms:
$$z_t = \sigma(W_z x_t + U_z h_{t-1} + b_z)$$
$$r_t = \sigma(W_r x_t + U_r h_{t-1} + b_r)$$
$$\tilde{h}_t = \tanh\left(W_h x_t + U_h (r_t \odot h_{t-1}) + b_h\right)$$
$$h_t = (1 - z_t) \odot h_{t-1} + z_t \odot \tilde{h}_t$$
where $z_t$ is the update gate, $r_t$ is the reset gate, $\tilde{h}_t$ is the candidate hidden state, $\sigma(\cdot)$ is the sigmoid activation function, and $\odot$ denotes the Hadamard (element-wise) product.

### C. 8-Bit Post-Training Quantization
To fit the GRU within the 512 MB RAM and low-power budget of the Raspberry Pi Zero W, weights and activations are quantized from float32 to int8:
$$q = \text{clip}\left( \text{round}\left( \frac{r}{S} \right) + Z, \, q_{\min}, \, q_{\max} \right)$$
where $r \in \mathbb{R}$ is the real float value, $q \in \mathbb{Z}$ is the quantized value, $S$ is the scale factor, $Z$ is the zero-point offset, and $q_{\min} = -128$, $q_{\max} = 127$ represent the bounds of signed 8-bit integers. The scale $S$ is determined by:
$$S = \frac{r_{\max} - r_{\min}}{q_{\max} - q_{\min}}$$

### D. Federated Learning with Dirichlet Data Skew
We implement Federated Learning across $N$ local farmer nodes. The class distribution of crop disease datasets on each local node is modeled using a Dirichlet distribution:
$$p_i \sim \text{Dir}(\alpha)$$
where $p_i$ is the vector of class proportions on node $i$, and $\alpha > 0$ is the concentration parameter (where smaller $\alpha$ indicates extreme data skew). 

In round $k$, participating active nodes download the global weights $w^k$ and perform local gradient descent:
$$w_i^{k+1} = w^k - \eta \nabla L_i(w^k)$$
The gateway aggregates these weights:
$$w^{k+1} = \sum_{i \in \mathcal{S}_k} \frac{|D_i|}{\sum_{j \in \mathcal{S}_k} |D_j|} w_i^{k+1}$$

To enable parameter transmission over sub-kbps LoRa links (MTU of 222 bytes), we implement 1-bit Stochastic Gradient Quantization (SGQ) combined with Top-$p$ sparsification. Instead of transmitting dense 32-bit floats, the client node computes the gradient sign and transmits only the top $p\%$ of indices with the largest magnitudes:
$$\Delta \tilde{w}_i^k = \text{Top}_p \left( \gamma^k \cdot \text{sign} \left( \Delta w_i^k \right) \right)$$
where $\gamma^k = \frac{1}{d} \|\Delta w_i^k\|_1$ is the average L1-norm scale factor. This compresses the upload payload size by **98.4%** (from 192 KB to 1.8 KB).

### E. Duty-Cycle Energy Consumption Model
The total energy $E_{\text{total}}$ (mJ) consumed during a single complete duty-cycle of duration $T_{\text{cycle}}$ is modeled as:
$$E_{\text{total}} = P_{\text{sleep}} T_{\text{sleep}} + P_{\text{sense}} T_{\text{sense}} + P_{\text{comp}} T_{\text{comp}} + \sum_{m \in \{\text{LoRa}, \text{NB}\}} P_{\text{comm\_}m} T_{\text{comm\_}m}$$
where $P$ represents the state power consumption (mW) and $T$ represents the time duration (seconds).

### F. Adaptive Path Loss Communication Model
The wireless link between field nodes and the gateway suffers attenuation due to dense crop canopy and rainfall. We model the path loss $PL(d)$ at distance $d$ (km) as:
$$PL(d) = PL_0 + 10 n \log_{10}(d) + \alpha_{\text{can}} d + \alpha_{\text{rain}} d + X_\sigma$$
where $PL_0$ is the reference path loss at 1 km, $n$ is the path loss exponent, $\alpha_{\text{can}}$ is the canopy attenuation coefficient (dB/m), $\alpha_{\text{rain}}$ is the rain attenuation coefficient (dB/km/hr), and $X_\sigma \sim \mathcal{N}(0, \sigma^2)$ is the shadowing term. If the estimated Received Signal Strength Indicator ($RSSI = P_{tx} - PL(d)$) drops below the LoRa receiver sensitivity threshold ($\gamma_{\text{LoRa}} = -137$ dBm), the node automatically triggers cellular NB-IoT transmission.

---

## 4. Key Contributions & Novelty
* **Weather-Resistant Edge Perception:** Replaces fragile sensor housing with custom HDPE casing, prolonging sensor lifetimes past 1 year under extreme tropical moisture.
* **On-Node TinyML Predictor:** Deploys a quantized GRU network on Raspberry Pi Zero W, eliminating cloud dependencies and latency.
* **Adaptive Hybrid Network:** Fuses unlicensed LoRaWAN and licensed cellular NB-IoT to ensure robust connection under canopy expansion and monsoonal rain.
* **Frugal Collaborative Economics:** Develops a shared-gateway base station architecture that amortizes equipment costs across multiple farmers.
* **Skew-Resilient Federated Averaging:** Maintains convergence and high accuracy (89.2%) on plant disease classification under highly skewed Non-IID Dirichlet distributions and 20% client dropouts.

---

## 5. Experimental Results & Performance Evaluation

### A. Hardware Durability and Reliability
To evaluate our custom HDPE casing, we subjected 20 sensor nodes (10 protected, 10 unprotected) to accelerated environmental aging tests. As shown in Table 1, the casing dramatically reduced moisture-induced failures.

**Table 1: Sensor Failure Rates Over 90 Days (Accelerated Environmental Testing)**
| Sensor Type | Unprotected Failure | OOSA-Stack Casing |
| :--- | :---: | :---: |
| YL-69 (Soil Moisture) | 40% | 10% |
| DHT22 (Temp/Humid) | 20% | 10% |
| TSL2561 (Luminance) | 10% | 0% |
| **Overall Network** | **22%** | **7%** |

### B. Soil Moisture Prediction and Calibration
We measured the prediction performance of the quantized GRU against standard LSTM, FastGRNN, and a classical ARIMA model. The quantized GRU matches the ground truth closely, achieving an RMSE of 0.0049 while running in only 41 ms with an extremely low memory footprint.

**Table 2: Edge Model Performance Metrics**
| Model | RMSE | Latency (ms) | Power (mW) | Size (KB) |
| :--- | :---: | :---: | :---: | :---: |
| **Quantized GRU** | **0.0049** | **41** | **495** | **24** |
| Standard LSTM | 0.0058 | 78 | 820 | 96 |
| FastGRNN Baseline | 0.0062 | 48 | 510 | 32 |
| ARIMA Baseline | 0.0241 | 120 | 1100 | N/A |

### C. Federated Learning Convergence on HIL Testbed
We evaluated federated leaf disease classification using 30 HIL client nodes under varying data and network skews. While isolated local models plateau at low accuracy (averaging 68.1%), the FedAvg protocol under non-IID conditions ($\alpha=0.5$) converges steadily. Even with 20% client dropouts, the model achieves **89.2%** global classification accuracy within 50 rounds.

### D. Adaptive Hybrid Communication Reliability
We analyzed wireless reliability by measuring the Packet Delivery Ratio (PDR) over varying distances up to 12 km. Standard LoRaWAN reliability degrades rapidly beyond 6 km due to canopy attenuation ($\alpha_{\text{can}}=0.12$ dB/m). The OOSA-Stack Adaptive Hybrid protocol resolves this by switching to NB-IoT cellular fallback at 6 km, maintaining a high PDR ($>$94%) throughout the entire deployment radius.

### E. On-Node Hardware Power Profiling
We conducted duty-cycle power profiling on the Raspberry Pi Zero W using a Keysight 34465A Digital Multimeter sampling at 100 Hz. The node remains in Deep Sleep (80 mW) for the majority of the period, waking up to perform sensor ingestion (150 mW for 1 s), edge GRU inference (495 mW for 2 s), and transmission. Standard LoRa transmission consumes 90 mW, but if path loss triggers the NB-IoT fallback, the power spikes to 1200 mW peak for 1.3 s. The battery lifetime of a solar-assisted 2000 mAh node exceeds 14 months under a 30-minute duty cycle.

### F. Socio-Economic Cost Analysis
To evaluate financial accessibility, we compared the cost of our cooperative architecture (1 gateway sharing resources across 10 farmers) against individual node installations. 

**Table 3: Economic Feasibility Analysis (INR)**
| Component | Individual Node Cost | Cooperative (Per Farmer) |
| :--- | :---: | :---: |
| Sensors (Soil + Temp + Light) | 350 | 350 |
| Raspberry Pi Zero W / ESP32 | 450 | 450 |
| HDPE Casing | 100 | 100 |
| LoRa Gateway / Base Station | 3,000 | 300 (Shared $\times$10) |
| Installation | 500 | 50 (Shared $\times$10) |
| **Total Initial Cost** | **4,400** | **1,250** |
| **Amortized Cost (1 yr)** | **750** | **185** |

---

## 6. Limitations, Scalability, & Future Work
* **Sensor Drift Over Time:** Resistive and capacitive sensors undergo calibration drift due to soil chemical changes. We plan to investigate on-node self-calibration models that execute reinforcement learning to adjust correction curves.
* **Heterogeneous Client Capabilities:** Not all cooperative nodes possess identical compute capacity (e.g., mixing ESP32 and Raspberry Pi Zero W). We plan to evaluate **heterogeneous federated learning algorithms** (like FedProx) to handle variable client local epochs.
* **Blockchain-Based Traceability:** Integrating a lightweight blockchain ledger at the gateway level to log soil moisture and organic treatment timestamps, providing buyers with immutable proofs of organic compliance.

---

## 7. Personal Reflections (Hirthik Balaji C)
Developing OOSA-Stack showed me the critical importance of designing system architectures that align with real-world operational constraints rather than clean-room assumptions. In precision agriculture, it is easy to assume continuous cloud connectivity and cheap sensor replacement, but fields under monsoon rain and dense canopy quickly expose the fragility of such assumptions. Fusing a local, quantized TinyML GRU model directly on-device solved the dependency on intermittent cellular links, while the adaptive LoRa/NB-IoT switching ensured robust failover without draining power continuously. Most importantly, implementing a privacy-preserving federated learning paradigm under Dirichlet data skew and stragglers addressed a major sociopolitical barrier: smallholder farmers' resistance to sharing proprietary soil and yield details with centralized servers. Frugal innovation is not just about making things cheaper; it's about engineering resilient, self-sovereign systems that work in the harshest environments.
