# AERO: Adaptive Execution Runtime for AI

**Concept:** A hardware-aware execution runtime that automatically detects computational bottlenecks and changes how AI workloads execute.

Imagine a developer running:

```bash
aero run model.gguf --workload workload.json
```

AERO profiles the workload and determines:
- Whether computation is CPU-bound or GPU-bound.
- Whether memory bandwidth is the limiting factor.
- Whether batching would improve throughput.
- Whether requests can reuse previously computed data.
- Whether CPU/GPU memory transfers are becoming expensive.
- Whether the current execution strategy violates latency targets.

It then selects an execution strategy.

### **The research contribution:** 
An adaptive scheduling algorithm that jointly considers compute utilization, memory pressure, request length and latency constraints.

Potential components:

|Component|Implementation|
|---|---|
|Runtime core|Rust|
|Workload profiler|Rust|
|Scheduler|Rust|
|GPU execution|CUDA integration|
|Model interface|ONNX Runtime / llama.cpp adapters|
|Python interface|PyO3|
|Dashboard|React|
|Benchmarking|Python|
### **What makes it interesting?**

Most optimization projects focus on one variable. You could investigate whether a scheduler that jointly optimizes multiple resource constraints performs better under mixed workloads.

Research question:

_Can online workload characterization and adaptive resource scheduling improve inference throughput while maintaining p95/p99 latency constraints on heterogeneous hardware?_

Your paper could evaluate:

- Throughput (tokens/second).
- Time to first token (TTFT).
- Inter-token latency.
- p50, p95 and p99 latency.
- Peak RAM and VRAM.
- GPU utilization.
- Energy consumption, where measurable.

> **Important**: AERO should not simply claim to outperform every inference engine. Compare it against established systems under identical conditions.

## **AERO Runtime**

**An adaptive, hardware-aware AI execution and optimization platform.**
Rust-powered infrastructure for diagnosing and optimizing AI workloads.
### **The four core subsystems**

1. **AERO Profiler**
    Collect CPU, GPU, memory, I/O, synchronization and latency measurements.
2. **AERO Analyzer**
    Identify the dominant bottleneck and explain why it occurs.
3. **AERO Scheduler**
    Dynamically select batching, concurrency, execution placement and memory-management policies.
4. **AERO Benchmark**
    Compare optimized execution against the original execution path and report statistically meaningful results.

### **Example product experience**

A developer has a model-serving application.

They execute:

```bash
aero profile --config experiment.yaml
```

### AERO performs the following:

1. Runs the workload under controlled conditions.
2. Collects performance metrics.
3. Identifies bottlenecks.
4. Tests alternative scheduling policies.
5. Compares results against the original configuration.
6. Produces an optimization report.

>**The important distinction:** AERO should not blindly modify the developer's application. It should provide measurable, reproducible optimizations that the developer can accept or reject.

**One important engineering reality:** Rust does not automatically make GPU inference faster. If the workload spends 95% of its execution time inside GPU kernels, replacing Python orchestration with Rust might produce very little improvement. Your profiler must establish where the time actually goes.
#### **4. How to turn this into a conference paper**

This is where I would be particularly strategic.

The **MLSys** research community explicitly covers efficient inference, serving, programming languages, runtimes, hardware-efficient ML and benchmarking. These are directly relevant to AERO.

**But there is a catch: LLM inference optimization is already a crowded research area.**

For example:
- vLLM uses memory-efficient KV-cache management.
- SGLang focuses on efficient structured generation and caching.
- LMCache focuses on KV-cache reuse and movement.

Simply implementing continuous batching, caching or GPU scheduling in Rust is not sufficient novelty.

### **Possible research contributions**

1. **Online bottleneck classification:** Distinguish compute-bound, memory-bound, I/O-bound and synchronization-bound workloads.
2. **Adaptive policy selection:** Select execution configurations based on observed workload behavior.
3. **Resource-aware scheduling:** Jointly account for CPU capacity, GPU availability, memory pressure and latency objectives.
4. **Reproducible benchmark suite:** Provide standardized workload traces and an evaluation framework for adaptive AI runtimes.

These are proposed contributions, not established discoveries. You will need to compare them with existing work and establish what is genuinely new.

### **Experimental design**

|Experiment|What you measure|
|---|---|
|Baseline vs AERO|End-to-end latency|
|Fixed vs adaptive batching|Throughput|
|Different memory policies|RAM/VRAM usage|
|Mixed request lengths|p95/p99 latency|
|CPU vs GPU placement|Resource utilization|
|Different concurrency levels|Throughput and latency trade-offs|

Use identical hardware, models, datasets, precision, input distributions and request traces for fair comparisons.
Run repeated trials, report variance and confidence intervals, and publish the raw benchmark data.

**Do not optimize only for tokens/second.** A system that increases throughput while making p99 latency dramatically worse may not be a better serving system


test this --> [colibri](https://justvugg.github.io/colibri/)
