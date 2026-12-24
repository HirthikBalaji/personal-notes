---
title: "Executive Summary: An AI-Driven Framework for Accurate Brainwave Classification in Non-Invasive BCIs"
---
# Executive Summary: An AI-Driven Framework for Accurate Brainwave Classification in Non-Invasive BCIs

This paper proposes an AI-driven framework that integrates advanced adaptive signal decomposition with a hybrid ensemble classifier to improve the classification accuracy of non-invasive EEG-based Brain-Computer Interfaces (BCIs).

**Publication Status:** Published in the proceedings of the **2025 IEEE 17th International Conference on Computational Intelligence and Communication Networks (CICN)**.  
* **DOI:** [10.1109/CICN67655.2025.11368225](https://doi.org/10.1109/CICN67655.2025.11368225)  
* **Details:** [[Research Papers/BCI/publication|IEEE Publication & Conference Details]]

## Key Done Work
* **VMD Denoising Pipeline:** Replaced traditional Empirical Mode Decomposition (EMD) and Wavelet Transforms with Variational Mode Decomposition (VMD) to eliminate noise, muscle artifacts, and mode-mixing.
* **Statistical Feature Selection:** Extracted variance, RMS, and information-theoretic entropy values across modes, filtering features using statistical t-tests to select only highly discriminative indicators.
* **Hybrid Ensemble Modeling:** Implemented a parallel classification stack combining a Deep Neural Network (DNN) for hierarchical representations, along with Support Vector Machines (SVM) and Ensemble Bagged Trees (EBT) for localized decision boundaries.
* **Adaptive Meta-Classification:** Fused the outputs of the parallel models using an adaptive meta-classifier that dynamically weights model predictions based on the active subject profile.

## Novelty & Contributions
1. **Mitigation of BCI Inefficiency:** Achieved up to **89.6% binary** and **71.5% multiclass accuracy**, outperforming conventional pipelines by up to 15% in absolute accuracy.
2. **Subject-Independent Adaptation:** Proves that combining VMD with meta-classification increases robustness against inter-subject physiological differences, enabling plug-and-play BCI functionality with minimal calibration.
