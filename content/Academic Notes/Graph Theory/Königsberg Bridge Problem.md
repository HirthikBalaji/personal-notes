---
title: "🌉 Königsberg Bridge Problem"
date: 2026-06-11
tags:
  - history
  - eulerian-path
  - graph-theory
---

# 🌉 The Königsberg Bridge Problem: The Birth of Graph Theory

In the early 18th century, the city of **Königsberg** in Prussia (now Kaliningrad, Russia) was divided by the Pregel River. The river surrounded two large islands, which were connected to each other and to the two mainland banks by **seven bridges**.

```
         [ North Bank (A) ]
         /       |       \
    Bridge 1  Bridge 2  Bridge 5
       /         |         \
 [ Kneiphof (C) ]-Bridge 7-[ Lomse (D) ]
       \         |         /
    Bridge 3  Bridge 4  Bridge 6
         \       |       /
         [ South Bank (B) ]
```

### The Challenge
The citizens of Königsberg entertained themselves with a riddle:
> **"Is it possible to take a walk through the city in such a way that you cross each of the seven bridges exactly once, without crossing any bridge twice?"**

---

## 💡 Leonhard Euler’s Abstraction (1736)

In 1736, the Swiss mathematician **Leonhard Euler** solved this problem. He realized that the physical shapes of the islands, riverbanks, and paths were completely irrelevant. The only things that mattered were:
1. The **landmasses** (the locations).
2. The **bridges** connecting them.

He abstracted the map into a mathematical diagram, which we now call a **Graph**. 

### Transforming the Map into a Graph

Euler replaced:
- Each **landmass** with a **Vertex (Node)**.
- Each **bridge** with an **Edge (Line)**.

Here is the resulting graph (a *multigraph*, because there are multiple edges between some nodes):

```mermaid
graph LR
    A((North Bank A))
    B((South Bank B))
    C((Kneiphof Island C))
    D((Lomse Island D))

    %% Bridges to Kneiphof (C)
    A ---|Bridge 1| C
    A ---|Bridge 2| C
    B ---|Bridge 3| C
    B ---|Bridge 4| C

    %% Bridges to Lomse (D)
    A ---|Bridge 5| D
    B ---|Bridge 6| D
    
    %% Bridge between islands
    C ---|Bridge 7| D

    style C fill:#f96,stroke:#333,stroke-width:2px
    style A fill:#6cf,stroke:#333,stroke-width:1px
    style B fill:#6cf,stroke:#333,stroke-width:1px
    style D fill:#6cf,stroke:#333,stroke-width:1px
```

---

## 📐 The Analysis: Degrees of Vertices

Euler solved the problem by counting the number of bridges connected to each landmass. In graph theory, this count is called the **Degree** of a vertex.

Let's calculate the degrees of our vertices:
- **North Bank (A)**: Connected to 3 bridges (2 to C, 1 to D) $\rightarrow$ **Degree = 3 (Odd)**
- **South Bank (B)**: Connected to 3 bridges (2 to C, 1 to D) $\rightarrow$ **Degree = 3 (Odd)**
- **Kneiphof Island (C)**: Connected to 5 bridges (2 to A, 2 to B, 1 to D) $\rightarrow$ **Degree = 5 (Odd)**
- **Lomse Island (D)**: Connected to 3 bridges (1 to A, 1 to B, 1 to C) $\rightarrow$ **Degree = 3 (Odd)**

---

## 📜 Euler's Rule for Walkability

Euler formulated a rule about traveling through a graph by crossing each edge exactly once. We now classify these walks as:

### 1. Eulerian Path
A path that visits every **edge** in the graph exactly once.
- **Rule**: A graph contains an Eulerian Path **if and only if** it has **exactly 0 or 2 vertices of odd degree**.
- If there are exactly 2 odd-degree vertices, the walk *must* start at one of them and end at the other.

### 2. Eulerian Circuit (or Cycle)
An Eulerian Path that starts and ends at the **same vertex**.
- **Rule**: A graph contains an Eulerian Circuit **if and only if** **all vertices have an even degree**.

---

## 🚫 The Verdict

Looking back at our Königsberg graph:
- Number of odd-degree vertices = **4** (A, B, C, and D all have odd degrees).
- Therefore, the graph contains **neither** an Eulerian Path nor an Eulerian Circuit.

> [!IMPORTANT] Conclusion
> It is **mathematically impossible** to walk through Königsberg crossing each bridge exactly once. 
> By proving this, Euler did not just solve a local riddle—he laid the foundation for the entire field of **Graph Theory** and **Topology**!

---

## 🧠 Test Your Knowledge

> [!NOTE] Brain Teaser
> If the city built **one additional bridge** between the North Bank (A) and Lomse Island (D), would it be possible to find a walk that crosses every bridge exactly once? If so, where would you have to start and end?
> 
> <details>
> <summary><b>Reveal Answer</b></summary>
>
> Yes! 
> - Adding a bridge between A and D changes their degrees:
>   - Degree of A: $3 \rightarrow 4$ (Even)
>   - Degree of D: $3 \rightarrow 4$ (Even)
> - Now, only B (degree 3) and C (degree 5) have **odd degrees**.
> - Because there are now **exactly 2 odd vertices**, an **Eulerian Path** exists!
> - You would have to **start at either B or C** and you would finish at the other.
> </details>

---
[[Academic Notes/Graph Theory/index|⬅️ Back to Home]] | [[Academic Notes/Graph Theory/Graph Basics & Terminology|Next Topic: Graph Basics & Terminology ➡️]]
