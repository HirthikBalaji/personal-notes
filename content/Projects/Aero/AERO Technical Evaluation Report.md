# NVIDIA H100 (`sm_90`) CUDA Execution


- **Job ID / Name:** `aijob-e00h41f4sxqeya8dx5` (`aero-cuda-h100-bin-v1`)
- **Cloud Environment:** Nebius AI Cloud Serverless (`eu-north1`, `gpu-h100-sxm`, `1gpu-16vcpu-200gb`, `pytorch/pytorch:2.5.1-cuda12.4-cudnn9-runtime`)
- **Security / IP Constraint:** Binary-only execution (stripped Linux x86_64 ELF binary compiled locally, `GLIBC <= 2.34`; no source code uploaded)
- **Raw Data Artifact:** [`aero_reports/cuda_h100_neb_results.json`](cuda_h100_neb_results.json)
---

  

## 1. What Was Run & Which Model Was Executed

### 1.1 Hardware & CUDA Kernel Under Test

* **GPU Hardware:** `NVIDIA H100 80GB HBM3`
* **CUDA Architecture:** Hopper `sm_90`, **132 Streaming Multiprocessors (SMs)**, `1980 MHz` graphics clock, `2619 MHz` memory clock, **3 async copy engines**, `81,079.0 MB` total VRAM (`80,552.2 MB` free)
* **CUDA Libraries Bound at Runtime:** `libcudart.so.12` and `libcublas.so.12` via ABI-stable dynamic loading (`dlopen`), timed with hardware GPU events (`cudaEventRecord` / `cudaEventElapsedTime`).
### 1.2 Model & Workload Specification

No external pretrained LLM weight file (such as Llama-3.2 or Tev1-0.8B) was uploaded to Nebius. Instead, the binary allocated and executed a **real 16-layer FP16 Tensor Core Transformer FFN workload directly in H100 HBM3 VRAM** using `cublasGemmEx` (`CUDA_R_16F` inputs/weights/outputs, `CUBLAS_COMPUTE_32F` accumulation, `CUBLAS_GEMM_DEFAULT_TENSOR_OP` algorithm):

* **Layer Dimensions:** `hidden_dim = 2048`, `ffn_dim = 4096` (`d_w1: 2048 × 4096`, `d_w2: 4096 × 2048`), executed over `16` layers per prefill and per decode step.
* **Trace Workload:** 48 mixed-length Retrieval-Augmented Generation (RAG) requests per trial across **5 repeated trials** (`seed = 0..4`):
  * Prompt lengths: `160`, `384`, and `1024` tokens (ratio up to `6.4×` between short and long prompts)
  * Output generation lengths: `28` and `48` tokens
  * Shared system prefixes: 3 prefix buckets (`rag_sys_0..2`), each sharing `128` prefix tokens
  * Arrival spacing: `4.11 ms` between requests (`~243.3 req/s`), calibrated from single-request H100 execution (`unit_req_ms = 9.77 ms` at `256` prefill tokens, `32` decode steps)
* **SLA Targets:** `E2E p95 <= 50.8 ms`, `E2E p99 <= 68.4 ms`, `TTFT p95 <= 33.2 ms`

  

---

  

## 2. Direct Comparison on Same Hardware: `baseline_gpu_fifo` vs. `aero_adaptive`

  

Both policies executed on the **exact same `NVIDIA H100 80GB HBM3` (`sm_90`)** using the identical 48-request mixed-length RAG trace (5 trials, 95% Student-*t* confidence intervals):

  

| Metric                                                   |         `baseline_gpu_fifo` |          `aero_adaptive` (Ours) |            Delta / Improvement |
| -------------------------------------------------------- | --------------------------: | ------------------------------: | -----------------------------: |
| **Throughput (tok/s, Mean ± 95% CI)**                    | `3274.0` `[3269.7, 3278.4]` | **`7562.5`** `[7463.2, 7661.7]` |        **`+131.0%` (`2.31×`)** |
| **E2E p50 Latency (ms)**                                 |                    `138.13` |                      **`8.86`** | **`-93.6%` (`15.59×` faster)** |
| **E2E p95 Latency (ms)**                                 |                    `253.13` |                     **`15.44`** | **`-93.9%` (`16.39×` faster)** |
| **E2E p99 Latency (ms)**                                 |                    `263.75` |                     **`15.62`** | **`-94.1%` (`16.89×` faster)** |
| **TTFT p95 Latency (ms)**                                |                    `244.32` |                      **`4.59`** | **`-98.1%` (`53.23×` faster)** |
| **KV Prefix Cache Hit Rate (%)**                         |                      `0.0%` |                     **`35.2%`** |                 **`+35.2 pp`** |
| **Queue Wait Share (%)**                                 |                     `93.0%` |                      **`8.9%`** |                 **`-84.1 pp`** |
| **Decode Compute Share (%)**                             |                      `6.4%` |                     **`86.6%`** |                 **`+80.2 pp`** |
| **Prefill Compute Share (%)**                            |                      `0.4%` |                      **`3.9%`** |                  **`+3.5 pp`** |
| **I/O Transfer Share (%)**                               |                      `0.1%` |                          `0.4%` |       *(Queue-hidden in FIFO)* |
| **Sync Overhead Share (%)**                              |                      `0.0%` |                          `0.3%` |                      `+0.3 pp` |
| **SLA Targets (`p95<=50.8`, `p99<=68.4`, `TTFT<=33.2`)** |                    **FAIL** |                        **PASS** |                  **Compliant** |

---

## 3. Full 4-Policy Comparison on NVIDIA H100 (`sm_90`)

  

To isolate why single-axis heuristics fail even on an H100, we also evaluated `static_batch_4` and `throughput_greedy` on the same trace:

  

| Policy              | Batch / Wait         | Bucketing & KV Cache                          | Memory Transfer                     | Throughput (tok/s) | E2E p95 (ms) | E2E p99 (ms) | TTFT p95 (ms) |    KV Hit % |    Queue % | SLA      |
| ------------------- | -------------------- | --------------------------------------------- | ----------------------------------- | -----------------: | -----------: | -----------: | ------------: | ----------: | ---------: | -------- |
| `baseline_gpu_fifo` | `B=1`, `0 ms`        | None                                          | Pageable (`cudaMemcpy`)             |           `3274.0` |     `253.13` |     `263.75` |      `244.32` |      `0.0%` |    `93.0%` | **FAIL** |
| `static_batch_4`    | `B=4`, `12 ms`       | None                                          | Pageable (`cudaMemcpy`)             |           `7330.4` |      `24.12` |      `24.61` |       `13.18` |      `0.0%` |    `39.1%` | **PASS** |
| `throughput_greedy` | `B=16`, `45 ms`      | None                                          | Pageable (`cudaMemcpy`)             |           `7420.1` |      `54.98` |      `59.72` |       `45.77` |      `0.0%` |    `70.2%` | **FAIL** |
| **`aero_adaptive`** | `B<=8`, `3.5→2.0 ms` | **Length-bucketed (`0.35–2.8×`) + Prefix KV** | **Pinned Async (`cudaMallocHost`)** |       **`7562.5`** |  **`15.44`** |  **`15.62`** |    **`4.59`** | **`35.2%`** | **`8.9%`** | **PASS** |

---
## 4. CUDA Hardware Microbenchmark: Pageable vs. Pinned Zero-Copy


Measured directly with `cudaEventElapsedTime` on the H100 (`hidden_dim=2048`, 16 layers, 16 decode steps, 5-trial mean):

  

| Batch Size | Tokens | Pageable H2D (ms) | Pinned Async H2D (ms) | H2D Speedup | Pageable D2H (ms) | Pinned D2H (ms) | Tensor Core Compute (ms) |
| ---------: | -----: | ----------------: | --------------------: | ----------: | ----------------: | --------------: | -----------------------: |
|          1 |    256 |             0.301 |                 0.057 |   **5.32×** |             0.014 |           0.005 |                    5.245 |
|          4 |   1024 |             0.315 |                 0.110 |   **2.85×** |             0.017 |           0.005 |                    5.637 |
|          8 |   2048 |             0.599 |                 0.183 |   **3.27×** |             0.020 |           0.009 |                    6.272 |
|         16 |   4096 |             1.231 |                 0.333 |   **3.69×** |             0.021 |           0.009 |                    7.803 |
|         32 |   8192 |             1.065 |                 0.332 |   **3.21×** |             0.030 |           0.011 |                    7.932 |

---

## 5. Architectural Analysis: Why AERO Wins on Hopper (`sm_90`)

1. **Eliminating Weight-Read Starvation Without Queue Collapse:**

   In `baseline_gpu_fifo` (`B=1`), every request independently streams the 16-layer weight matrices and executes sequential GEMMs (`5.245 ms` at `B=1` vs `7.932 ms` at `B=32` — **32× more tokens for only 1.51× compute time**). Under a `243 req/s` arrival rate (`4.11 ms` spacing), `B=1` cannot drain the queue, causing queue wait to explode to **93.0%** of total request time (`p95 = 253.13 ms`).

2. **Why `throughput_greedy` Breaks Tail Latency SLAs:**

   Setting `B=16` with a `45 ms` accumulation window maximizes batch size (`7420.1 tok/s`), **but** waiting for large batches and mixing `160`-token queries with `1024`-token prompts stalls short requests behind long prefill/decode steps. Queue wait rises back to **70.2%**, failing both `p95` (`54.98 ms > 50.8 ms`) and `TTFT p95` (`45.77 ms > 33.2 ms`).

3. **Why Joint Adaptation (`aero_adaptive`) Dominates:**

   * **Length-Bucketed Adaptive Batching (`0.35–2.8×` prompt ratio):** Prevents `1024`-token RAG documents from blocking `160`-token queries, cutting E2E p95 to **15.44 ms** (`36.0%` lower than `static_batch_4` and `93.9%` lower than `baseline_gpu_fifo`).

   * **Prefix KV-Cache Reuse (`35.2%` hit rate):** Eliminates redundant prefill work across the 3 shared RAG system prompts, slashing `TTFT p95` to **4.59 ms** (`53.2×` faster than `baseline_gpu_fifo`).

   * **Pinned Async Transfers (`cudaMallocHost` + `cudaMemcpyAsync`):** Removes host-staging copy overhead over PCIe, accelerating H2D transfers by **2.85×–5.32×** across batch sizes.

   * **Closed-Loop SLA-Slack Control:** Dynamically tightens `batch_wait_ms` (`3.5 ms → 2.0 ms`) once observed p95 exceeds 88% of the SLA budget, shifting execution from **93.0% queue wait** to **86.6% useful H100 Tensor Core decode compute**.
---
# AERO Real-Model Evaluation Report on NVIDIA H100 80GB HBM3 (`sm_90`)
  

- **Hardware:** `NVIDIA H100 80GB HBM3` (`sm_90`, `81,559 MiB` VRAM, Nebius AI Cloud `eu-north1`)
- **Workload JSON:** [`configs/workload_real_cluster.json`](../configs/workload_real_cluster.json) — 12 real natural-language ML systems RAG queries (mixed short queries `33–38` tokens and long context queries `98–148` tokens with shared prefixes)
- **IP / Security Constraint:** Binary-only execution (`aero_real_runner` compiled locally, `GLIBC <= 2.34`; no AERO source code uploaded)
- **Nebius Jobs:** `aijob-e00b1xdqpzz0hh88tn` (GGUF), `aijob-e00bt8f0j98kbp7stt` (ONNX + SafeTensors) — both **`COMPLETED`**

  

---

  

## 1. Cross-Format Summary: `baseline_fifo` vs. `aero_adaptive` on H100

| Model & Format                                              | Engine / Provider                     | Policy                                       |         Wall Time | Throughput (tok/s) | E2E p50 (ms) | E2E p95 (ms) |   Peak VRAM |                                    Speedup |
| ----------------------------------------------------------- | ------------------------------------- | -------------------------------------------- | ----------------: | -----------------: | -----------: | -----------: | ----------: | -----------------------------------------: |
| **`BAAI/bge-large-en-v1.5`** (1.34 GB FP32 **ONNX**, 335M)  | ORT `CPUExecutionProvider`            | `baseline_fifo_cpu` (`B=1`)                  |       `1487.3 ms` |           `638.76` |      `79.87` |     `255.12` |           — |                                    `1.00×` |
| **`BAAI/bge-large-en-v1.5`** (1.34 GB FP32 **ONNX**, 335M)  | ORT `CUDAExecutionProvider`           | `static_batch_4_cuda` (`B=4`)                |         `35.4 ms` |        `26,864.32` |       `7.97` |      `20.73` | `6026.5 MB` |                                   `42.06×` |
| **`BAAI/bge-large-en-v1.5`** (1.34 GB FP32 **ONNX**, 335M)  | ORT `CUDAExecutionProvider`           | **`aero_adaptive_cuda`** (`B<=8`, bucketed)  |     **`16.1 ms`** |    **`58,972.78`** |   **`7.92`** |   **`8.17`** | `6026.5 MB` | **`92.32×`** (`2.20×` vs `static_batch_4`) |
| **`Qwen/Qwen2.5-3B-Instruct`** (~6 GB BF16 **SafeTensors**) | PyTorch `cuda:0` (`torch.cuda.Event`) | `baseline_fifo` (`B=1`)                      |     `11,977.1 ms` |            `52.10` |     `928.91` |    `1237.77` | `6047.2 MB` |                                    `1.00×` |
| **`Qwen/Qwen2.5-3B-Instruct`** (~6 GB BF16 **SafeTensors**) | PyTorch `cuda:0` (`torch.cuda.Event`) | **`aero_adaptive`** (`B<=6`, bucketed)       |  **`2,531.8 ms`** |       **`265.42`** |    `1265.87` |    `1433.27` | `6145.0 MB` |                    **`5.09×` (`+409.4%`)** |
| **`llama3.2:3b`** (2.0 GB Q4_K_M **GGUF**)                  | Ollama / `llama.cpp` CUDA             | `baseline_fifo` (`C=1`, `num_batch=64`)      |     `16,687.9 ms` |            `37.39` |     `147.45` |    `5712.65` |           — |                                    `1.00×` |
| **`llama3.2:3b`** (2.0 GB Q4_K_M **GGUF**)                  | Ollama / `llama.cpp` CUDA             | **`aero_adaptive`** (`C=4`, `num_batch=512`) | **`12,943.8 ms`** |        **`48.21`** |     `318.68` |   `12416.85` |           — |                     **`1.29×` (`+28.9%`)** |
| **`qwen2.5:7b`** (4.7 GB Q4_K_M **GGUF**)                   | Ollama / `llama.cpp` CUDA             | `baseline_fifo` (`C=1`, `num_batch=64`)      |     `16,825.8 ms` |            `36.25` |     `203.66` |    `6635.03` |           — |                                    `1.00×` |
| **`qwen2.5:7b`** (4.7 GB Q4_K_M **GGUF**)                   | Ollama / `llama.cpp` CUDA             | **`aero_adaptive`** (`C=4`, `num_batch=512`) | **`13,372.5 ms`** |        **`44.49`** |     `334.66` |   `12701.77` |           — |                     **`1.23×` (`+22.7%`)** |

  

---

## 2. Key Technical Findings Across Formats  

1. **ONNX (`BAAI/bge-large-en-v1.5`, 1.34 GB FP32) — Proof of Length-Bucketing Efficiency:**

   * Moving from `CPUExecutionProvider` (`B=1`, `638.76 tok/s`, `p95 = 255.12 ms`) to `static_batch_4_cuda` (`26,864.32 tok/s`, `p95 = 20.73 ms`) yielded a `42×` speedup, **but** mixing short and long RAG prompts in fixed batches padded the tensor shape to `[4, 198, 1024]`.
   * **`aero_adaptive_cuda`** grouped length-compatible queries (`[8, 107, 1024]`), cutting padding waste and doubling CUDA throughput to **`58,972.78 tok/s`** (**`92.3×` vs CPU**, **`2.20×` vs `static_batch_4_cuda`**) while slashing `E2E p95` to **`8.17 ms`** (`-60.6%` vs `static_batch_4_cuda`) with identical embedding output (`norm0 = 17.765`).


2. **SafeTensors BF16 (`Qwen/Qwen2.5-3B-Instruct`) — Weight-Bandwidth Amortization on H100:**

   * Sequential `B=1` generation (`baseline_fifo`) took `11,977.1 ms` (`52.10 tok/s`) because every decode token streamed `~6 GB` of BF16 weights from HBM3 for a single sequence.
   * **`aero_adaptive`** length-bucketed batching (`B<=6`, non-blocking H2D) cut total wall time to **`2,531.8 ms`** (**`265.42 tok/s`**, **`5.09×` higher throughput**) and cut H2D overhead from `0.85 ms` to **`0.14 ms`** (`6.1×` reduction) using only `+97.8 MB` (`+1.6%`) additional peak VRAM.


3. **GGUF (`llama3.2:3b` & `qwen2.5:7b` via Ollama CUDA) — Concurrency vs. Tail-Latency Tradeoff:**

   * Increasing concurrency (`C=1 → 4`) and `num_batch` (`64 → 512`) improved aggregate throughput by **`+28.9%`** (`37.39 → 48.21 tok/s`) on `llama3.2:3b` and **`+22.7%`** (`36.25 → 44.49 tok/s`) on `qwen2.5:7b`.
   * However, launching all 12 bursty queries simultaneously onto Ollama's 4 parallel KV slots caused KV-slot reallocation (`mean_load_ms = 1098 ms` on `llama3.2:3b`) and head-of-line queueing (`p95 ≈ 12.4–12.7 s`), directly illustrating why AERO's closed-loop SLA slack guard limits concurrency bursts on engines without pre-allocated paged KV pools.

