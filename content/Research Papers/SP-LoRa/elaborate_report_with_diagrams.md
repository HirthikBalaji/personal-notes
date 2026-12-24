# Detailed Technical Report: SP‑LoRA Architecture & Workflows

This report provides a detailed technical overview of **SP-LoRA (Spectral-Prior Low-Rank Adaptation)**, illustrating its key structural components, SVD-based prior initialization, and optimization workflows using visual diagrams.

---

## 1. High-Level Comparison of Adaptation Paradigms

To understand the difference in parameter updates and memory footprints, we compare three adaptation paradigms: **Full Fine-Tuning (Full-FT)**, **Standard LoRA**, and **SP-LoRA**.

```mermaid
graph TD
    subgraph Full_FT ["Full Fine-Tuning (FT)"]
        in1["Input Vector (x)"] --> W_FT["Trainable Weight Matrix (W)"]
        W_FT --> out1["Output (y = W*x)"]
        style W_FT fill:#f87171,stroke:#b91c1c,stroke-width:2px
    end

    subgraph Standard_LoRA ["Standard LoRA"]
        in2["Input Vector (x)"] --> W0_freeze["Frozen Pretrained Weight (W_0)"]
        in2 --> A_train["Trainable Matrix A (r x d)"]
        A_train --> B_train["Trainable Matrix B (d x r)"]
        B_train --> scale["Scaling (alpha / r)"]
        W0_freeze --> sum1["Sum (+)"]
        scale --> sum1
        sum1 --> out2["Output (y = W_eff * x)"]
        
        style W0_freeze fill:#93c5fd,stroke:#1d4ed8,stroke-width:2px
        style A_train fill:#facc15,stroke:#a16207,stroke-width:2px
        style B_train fill:#facc15,stroke:#a16207,stroke-width:2px
    end

    subgraph SP_LoRA ["SP-LoRA (Proposed)"]
        in3["Input Vector (x)"] --> W0_freeze_sp["Frozen Pretrained Weight (W_0)"]
        in3 --> A_train_sp["Trainable Matrix A (r x d)"]
        A_train_sp --> B_train_sp["Trainable Matrix B (d x r)"]
        B_train_sp --> scale_sp["Scaling (alpha / r)"]
        W0_freeze_sp --> sum2["Sum (+)"]
        scale_sp --> sum2
        sum2 --> out3["Output (y = W_eff * x)"]
        
        %% Spectral Regularization Path
        A_train_sp -.-> spec_loss["Spectral-Prior Loss (R_spec)"]
        B_train_sp -.-> spec_loss
        svd_data["Offline SVD: U, S, V"] -.-> spec_loss
        spec_loss -.-> optm["AdamW Optimizer"]
        optm -.-> |"Constrained Gradients"| A_train_sp
        optm -.-> |"Constrained Gradients"| B_train_sp

        style W0_freeze_sp fill:#93c5fd,stroke:#1d4ed8,stroke-width:2px
        style A_train_sp fill:#4ade80,stroke:#15803d,stroke-width:2px
        style B_train_sp fill:#4ade80,stroke:#15803d,stroke-width:2px
        style spec_loss fill:#c084fc,stroke:#6b21a8,stroke-width:2px
        style svd_data fill:#cbd5e1,stroke:#475569,stroke-width:2px
    end
```

---

## 2. Offline Initialization: SVD and Penalty Weight Generation

Before training begins, SP-LoRA analyzes the frozen pretrained weight matrix $W_0$ using Singular Value Decomposition (SVD). This step occurs once (offline) and does not add overhead during backpropagation.

```mermaid
flowchart TD
    W0["Pretrained Frozen Weight (W_0)"] --> SVD["Singular Value Decomposition (SVD)"]
    SVD --> U["Left Singular Vectors (U)"]
    SVD --> S["Singular Values (S)"]
    SVD --> V["Right Singular Vectors (Vh)"]
    
    S --> Inv["Inverse Scaling: gamma / (S + epsilon)"]
    Inv --> Lambda["Regularization Weight Matrix (Lambda)"]
    
    U --> Buffer["Register PyTorch Buffers (U, Vh, Lambda)"]
    Vh --> Buffer
    Lambda --> Buffer
    
    style W0 fill:#93c5fd,stroke:#1d4ed8,stroke-width:2px
    style Buffer fill:#4ade80,stroke:#15803d,stroke-width:2px
```

---

## 3. Online Training: Feedforward and Backpropagation Loop

During the training forward pass, the model calculates standard task loss. It then computes the custom **spectral-prior regularization loss** ($\mathcal{R}_{spec}$) using the registered buffers.

```mermaid
sequenceDiagram
    autonumber
    participant Data as Training Data Batch
    participant Model as SP-LoRA Model
    participant Loss as Cross-Entropy Loss
    participant Reg as Spectral-Prior Regularizer
    participant Optm as AdamW Optimizer

    Data->>Model: Input Vector (x) and Labels (y)
    Model->>Model: Forward pass: y_pred = (W_0 + (alpha/r)*B*A) * x
    Model->>Loss: Compute Task Loss L(y_pred, y)
    
    Note over Model, Reg: Online Regularization calculation
    Model->>Reg: Retrieve weights A and B
    Reg->>Reg: Project updates onto SVD vectors: M = U^T * B * A * V
    Reg->>Reg: Scale by prior: penalty = Trace(M * Lambda * M^T)
    Reg->>Loss: Add penalty to task loss: Total_Loss = Loss + penalty
    
    Loss->optm: Backward pass: Compute total gradients
    optm->>Model: Update adapter parameters A and B
```

---

## 4. Why SP‑LoRA Prevents Overfitting (Conceptual Subspace Projection)

The diagram below illustrates how SP-LoRA constrains the update vector $\Delta W = BA$ to remain aligned with the principal semantic pathways of the model.

```mermaid
graph LR
    subgraph Update_Space ["Update Dimension Space"]
        direction LR
        W_init["Pretrained Weight (W_0)"] --> |"Semantic Pathway (High Singular Value)"| Update_Allowed["SP-LoRA Update (Low Penalty)"]
        W_init --> |"Noise Dimension (Low Singular Value)"| Update_Blocked["Noisy Update (High Penalty)"]
    end
    
    style Update_Allowed stroke:#15803d,stroke-width:3px,stroke-dasharray: 0
    style Update_Blocked stroke:#b91c1c,stroke-width:3px,stroke-dasharray: 5 5
```

* **Principal Pathway (Large Singular Value $\sigma_i$)**: The regularization penalty $\Lambda_{ii} = \frac{\gamma}{\sigma_i + \epsilon}$ is very small. The model is allowed to adapt along this pathway freely.
* **Noise Pathway (Small Singular Value $\sigma_i$)**: The regularization penalty $\Lambda_{ii}$ becomes very large. Any update in this direction is heavily penalized, preventing the model from fitting to noise in data-scarce settings.
