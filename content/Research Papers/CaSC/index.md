---
title: "Confidence-Aware Self-Consistency (CaSC) Project Directory"
---
# Confidence-Aware Self-Consistency (CaSC) Project Directory

Welcome to the **Confidence-Aware Self-Consistency (CaSC)** project folder. This directory contains files related to inference-time compute optimization in LLM reasoning.

## 📂 Directory Contents

* 📝 **[[Research Papers/CaSC/technical_report|Technical Report]]**  
  A detailed technical report explaining our token-level probability feature extraction ($c_{\text{mean}}$, $\sigma_c$, $L_{\text{norm}}$, $H$), the trained logistic regression gating model, and the weighted majority voting scheme. Includes a Mermaid decision flowchart.

* ⚡ **[[Research Papers/CaSC/summary|Executive Summary]]**  
  A short, crisp overview of the paper, detailing how the framework dynamically gates reasoning trajectories on `Qwen2.5-1.5B-Instruct` to save 80% compute while maintaining accuracy.

* 📄 **`CaSC.tex`**  
  The LaTeX source file containing the academic paper draft and mathematical proofs establishing expected sample complexity bounds under Beta priors.
