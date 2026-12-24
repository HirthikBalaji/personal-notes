# SMOTP4SB MVA2027 --- Track 1 Strategy

## Bird Detection and Multi-Object Tracking (SO-HOTA)  

> **Objective:** Build a strong, reproducible Track 1 submission by improving small-bird detection and maintaining stable identities across frames.
> **Reality check:** No approach can guarantee a win or a perfect private-test score. This plan prioritizes the competition metric and the strongest bottlenecks identified in the official baseline and evaluation material.

  

## 1. Competition target

Track 1 uses **SO-HOTA**. It measures both:

-   **Detection accuracy (SO-DetA):** finding birds with sufficiently
    accurate bounding-box centres.
-   **Association accuracy (SO-AssA):** maintaining the same identity
    for each bird across frames.
The score combines these components:

$$\mathrm{SO\text{-}HOTA}=\sqrt{\mathrm{SO\text{-}DetA}(\alpha)\times\mathrm{SO\text{-}AssA}}
$$

The final score averages across matching thresholds

($\alpha=0.05$,0.10,$\ldots$,0.95). Matching is based on

**Dot Distance**, not IoU. A detection can therefore receive useful credit when its centre is close even if the boxes do not overlap.

**Strategy implication:** Optimize the complete detector-plus-tracker using the official SO-HOTA evaluator. Do not select models only by COCO mAP or IoU.

## 2. Dataset challenges

The competition dataset contains:

- **128 training sequences** and **1,256 annotated bird tracks**.
- 38 public-test sequences; private-test size is undisclosed.
- JPEG frames at **30 FPS**.
- Mostly *3840×2160 videos,* with some 1920×1080 videos.
- Birds often smaller than *32×32 pixels*.
- Difficult backgrounds such as river rocks and moving water.
- **IMU for only a subset of sequences**. Drone attitude is not camera attitude; the gimbal has delay and the camera can pan, tilt, and zoom independently.

The official baseline uses **YOLOv8-SMOT**, based on the MVA2025 winning tracking method. Its analysis highlights detection recall and tracking errors as major bottlenecks. Missing detections and fragmented tracks damage tracking performance.

### **Main bottleneck**

  

**First improve recall without flooding the tracker with false positives; then improve identity association.**

  

A larger detector alone is not enough. Small targets and hard scenes require data-aware training, careful inference, and end-to-end metric validation.