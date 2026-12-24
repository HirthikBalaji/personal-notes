---
title: "Technical Report: Advanced Computational Dynamics of Stochastic Predator-Prey Systems"
---
# Technical Report: Advanced Computational Dynamics of Stochastic Predator-Prey Systems
**Author:** Hirthik Balaji C  
**Affiliation:** Department of Mechanical Engineering, Amrita School of Engineering, Amrita Vishwa Vidyapeetham, Chennai, India  

---

## 1. Executive Summary & Overview
Theoretical ecology has long relied on deterministic differential equations to model predator-prey dynamics, an assumption that ignores environmental noise, disease, and random resource fluctuations. Modeling these stochastic dynamics requires frameworks that can handle non-stationarity, noise, and complex multi-species feedback loops.

In this project, I evaluated and compared five computational paradigms applied to a highly nonlinear, three-dimensional **stochastic eco-epidemiological system**. The model tracks three populations: prey ($x$), susceptible predators ($y$), and infected predators ($z$), incorporating logistic self-regulation, a Holling Type II functional response, a prey refuge, selective harvesting, disease transmission, and multiplicative white noise. I compared a classical stochastic integration scheme (**Milstein**), deep learning models (**Physics-Informed Neural Networks** and **Neural ODEs**), a data-driven sparse regression equation-discovery algorithm (**SINDy**), and a probability density solver (**DD-RBFNN**). My experiments show that no single method dominates: the Milstein scheme excels at forward trajectory simulation, SINDy provides unparalleled interpretability, and DD-RBFNN produces smooth, reliable probability density estimates in the distribution tails, which is crucial for estimating extinction risks.

---

## 2. Mathematical Formulation of the Target System
The governing system of coupled stochastic differential equations (SDEs) is defined as:

$$\frac{dx}{dt} = x(1-x) - \frac{x(1-\rho)(\phi_1 y + \phi_2 z)}{1 + l(1-\rho)x} + \sigma_1 x \xi_1(t)$$

$$\frac{dy}{dt} = \frac{\alpha \phi_1 (1-\rho) xy}{1 + l(1-\rho)x} - \delta y - \epsilon yz - h_1 y + \sigma_2 y \xi_2(t)$$

$$\frac{dz}{dt} = \frac{\beta \phi_2 (1-\rho) xz}{1 + l(1-\rho)x} + \epsilon yz - \eta z - h_2 z + \sigma_3 z \xi_3(t)$$

Where:
* $x(t), y(t), z(t)$ are the prey, susceptible predator, and infected predator densities.
* $\rho$ is the prey refuge proportion; $l$ is the handling time.
* $\phi_1, \phi_2$ are predation rates; $\alpha, \beta$ are conversion efficiencies.
* $\delta, \eta$ are natural mortality rates; $\epsilon$ is the disease transmission rate.
* $h_1, h_2$ are harvesting intensities; $\sigma_i x_i \xi_i(t)$ represents multiplicative environmental noise, where $\xi_i(t)$ are independent Gaussian white noise processes.

---

## 3. Compared Computational Methodologies
To analyze this system, I implemented and compared the following methods:

```mermaid
graph TD
    Stochastic[Stochastic Dynamics SDE] --> Trajectories[Milstein Numerical Paths]
    Trajectories --> Smoothing[Savitzky-Golay Differentiator]
    Smoothing --> SINDy[SINDy Discovery]
    SINDy --> Library[Polynomial Basis Library]
    SINDy --> STLSQ[Sequential Thresholded Least Squares]
    STLSQ --> Discovered[Sparse Deterministic ODEs]
    
    Stochastic --> DD-RBFNN[DD-RBFNN Density Solver]
    DD-RBFNN --> FPK[Fokker-Planck Equation]
    FPK --> Density[Smooth Tail Probabilities / Extinction Risk]
```

### A. Milstein Stochastic Integration
A classical numerical solver for SDEs. By including the derivative of the diffusion coefficient, it improves strong convergence to order one (compared to Euler-Maruyama's order one-half):
$$X_{n+1} = X_n + F(X_n)\Delta t + G(X_n)\Delta W_n + \frac{1}{2} G(X_n)G'(X_n)\left(\Delta W_n^2 - \Delta t\right)$$
This correction is crucial for handling the multiplicative noise in our model.

### B. Physics-Informed Neural Networks (PINNs)
A feedforward neural network $\mathcal{N}_\theta(t)$ trained to predict the deterministic drift trajectories. The loss function contains a data-fitting term and a physics residual term obtained via automatic differentiation:
$$\mathcal{L} = \mathcal{L}_{\text{IC}} + \mathcal{L}_{\text{phys}} = \sum \left\| \mathcal{N}_\theta(0) - X_0 \right\|^2 + \frac{1}{N}\sum_{i=1}^N \sum_{j=1}^3 R_j^2(t_i)$$
Where $R_j$ represents the residuals of the deterministic drift equations.

### C. Sparse Identification of Nonlinear Dynamics (SINDy)
An algorithm that discovers governing equations from data by solving a sparse regression problem in a function library $\Theta(\mathbf{X})$:
$$\dot{\mathbf{X}} = \Theta(\mathbf{X})\,\Xi$$
Using **Sequential Thresholded Least Squares (STLSQ)**, coefficients below a threshold $\gamma$ are iteratively set to zero, leaving only the active mathematical terms.

### D. Data-Driven Radial Basis Function Neural Network (DD-RBFNN)
This method targets the associated **Fokker-Planck-Kolmogorov (FPK) equation** to solve for the probability density function $p(x,y,z,t)$ directly:
$$\frac{\partial p}{\partial t} = -\sum_{i=1}^3 \frac{\partial}{\partial x_i} [F_i(X)p] + \frac{1}{2}\sum_{i=1}^3 \frac{\partial^2}{\partial x_i^2} [G_i^2(X)p]$$
Using Gaussian radial basis functions as an ansatz, it maps the state space probability distribution without needing billions of Monte Carlo trajectory simulations.

---

## 4. Key Contributions & Novelty
* **Multi-Paradigm Comparative Study:** This work is the first to compare classical integration, PINNs, SINDy, and FPK solvers (RBFNN) on a highly nonlinear, 3D stochastic eco-epidemiological system with multiplicative noise.
* **Equation Discovery under Noise:** Proves that SINDy, combined with Savitzky-Golay pre-smoothing, can recover the exact deterministic biological mechanisms (e.g., Holling Type II terms, predation, harvesting) from noisy stochastic trajectories.
* **Rare-Event Extinction Profiling:** Demonstrates that the DD-RBFNN Fokker-Planck approach produces smooth, continuous probability densities in the distribution tails. This avoids the noisy, sparse bins in the tail distributions that occur with Monte Carlo sampling, providing a more reliable way to estimate extinction risks.

---

## 5. Comparative Evaluation Summary
Each method was evaluated across four criteria:

| Method | Trajectory Accuracy | Computational Cost | Interpretability | Tail Estimation (Extinction Risk) |
| :--- | :--- | :--- | :--- | :--- |
| **Milstein** | Excellent (Ground Truth) | Low (per path) | High (implicit) | Poor (requires massive Monte Carlo sampling) |
| **PINNs** | Moderate | High (training) | Low (black box) | N/A (predicts expected drift only) |
| **SINDy** | High | Low (after training) | Excellent (recovers equations) | N/A (recovers deterministic drift only) |
| **DD-RBFNN**| N/A | High (training) | Moderate | Excellent (solves probability density directly) |

### Key Findings
1. **SINDy Interpretability:** The STLSQ algorithm successfully identified $x$ (logistic growth), $xy$ and $xz$ (predation), $yz$ (disease transmission), and $x^2$ (self-regulation), mapping recovered terms directly back to biological mechanisms.
2. **PINN Optimization:** The two-stage training strategy (Adam optimization followed by L-BFGS refinement) was crucial. Standalone Adam optimization frequently converged to local minima that satisfied the differential equations but missed the correct initial conditions.
3. **Fokker-Planck Tail Advantage:** For rare events, DD-RBFNN outperformed Monte Carlo sampling. At moderate sample sizes, Monte Carlo methods struggled to capture the tail probabilities of population extinction, whereas the RBFNN FPK solver generated smooth, stable probability distributions.

---

## 6. Limitations, Scalability, & Future Work
* **Deterministic Focus of Machine Learning Models:** PINNs and SINDy are designed to learn the deterministic drift component. They do not model the stochastic diffusion matrix directly.
* **Dimensionality Limits:** Numerical solutions to the Fokker-Planck equation suffer from Bellman's curse of dimensionality. Scaling DD-RBFNN to ecosystems with more than three or four species is computationally challenging.
* **Derivative Noise Amplification:** Estimating derivatives from noisy time series in SINDy is ill-conditioned. Future work will integrate **Integral-SINDy** formulations to bypass numerical differentiation.
* **Stochastic SINDy:** I plan to extend the SINDy framework to discover both the drift vector and the diffusion matrix simultaneously from noisy data, enabling the recovery of the complete SDE structure.

---

## 7. Personal Reflections (Hirthik Balaji C)
This project highlights the trade-off between black-box prediction and physical interpretability. While neural networks like PINNs and RBFNNs are highly flexible function approximators, they do not help a biologist understand *why* a system behaves a certain way. Implementing SINDy was a turning point for me: it demonstrated that we can use data-driven methods to recover clean, readable differential equations that match the underlying physics and biology. This project convinced me that scientific machine learning should strive for parsimonious, interpretable models rather than simply building larger, more complex neural networks.
