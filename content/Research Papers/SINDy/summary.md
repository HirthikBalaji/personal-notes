---
title: "Executive Summary: Advanced Computational Dynamics of Stochastic Predator-Prey Systems"
---
# Executive Summary: Advanced Computational Dynamics of Stochastic Predator-Prey Systems

This paper presents a comprehensive comparative evaluation of classical, sparse regression, and deep learning frameworks applied to a highly nonlinear 3D stochastic eco-epidemiological predator-prey system with multiplicative noise.

## Key Done Work
* **Benchmark System Modeling:** Analyzed a 3D system tracking prey, healthy predators, and infected predators incorporating logistic growth, Holling Type II functional responses, prey refuges, harvesting, and multiplicative white noise.
* **Classical Trajectory Integration:** Implemented the Milstein scheme, which achieves strong order one convergence (improving upon Euler-Maruyama's order 1/2) for SDEs with state-dependent noise.
* **Equation Discovery (SINDy):** Evaluated the Sparse Identification of Nonlinear Dynamics (SINDy) method with Sequential Thresholded Least Squares (STLSQ) regression, coupled with Savitzky-Golay pre-smoothing to filter out noise from trajectories.
* **Probability Density Simulation (DD-RBFNN):** Applied a data-driven Radial Basis Function Neural Network to solve the associated Fokker-Planck-Kolmogorov (FPK) partial differential equation directly.

## Novelty & Contributions
1. **Comparative Machine Learning / Numerical SDE Analysis:** Highlights structural trade-offs between black-box deep learning (PINNs, Neural ODEs), classical integration (Milstein), and symbolic discovery (SINDy).
2. **Equations Discovered from Noise:** Proves that SINDy can recover the exact underlying deterministic differential equations (density-dependent regulation, predation, harvesting) from stochastic paths without pre-supposing their forms.
3. **Rare Event Extinction Modeling:** Demonstrates that the DD-RBFNN Fokker-Planck approach produces smooth, continuous probability densities in the distribution tails. This resolves the noisy, empty bins that occur in Monte Carlo histograms, providing a reliable way to compute population extinction risks.
