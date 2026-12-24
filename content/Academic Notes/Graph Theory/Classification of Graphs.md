---
title: "📊 Classification of Graphs"
date: 2026-06-11
tags:
  - classification
  - graph-types
  - math
---

# 📊 Classification of Graphs

Graphs are classified based on specific constraints, structures, and properties. Understanding these classes helps in selecting the right algorithms for network analysis.

---

## 1. Simple vs. Multi vs. Pseudographs

These are classified by what kinds of edges they permit:

| Graph Type | Multiple Edges Allowed? | Loops Allowed? |
| :--- | :---: | :---: |
| **Simple Graph** | ❌ No | ❌ No |
| **Multigraph** |  Yes | ❌ No |
| **Pseudograph** |  Yes |  Yes |

---

## 2. Complete Graph ($K_n$)

A **Complete Graph** is a simple undirected graph in which **every pair of distinct vertices is connected by a unique edge**. 

- Denoted as $K_n$, where $n$ is the number of vertices.
- Every vertex has the same degree: **$n - 1$**.
- Total number of edges in $K_n$ is:
  
  $$|E| = \frac{n(n - 1)}{2}$$

```mermaid
graph TD
    subgraph K3 
    a1((1)) --- a2((2))
    a2 --- a3((3))
    a3 --- a1
    end
    
    subgraph K4 
    b1((1)) --- b2((2))
    b2 --- b3((3))
    b3 --- b4((4))
    b4 --- b1
    b1 --- b3
    b2 --- b4
    end
```


---

## 3. Regular Graph ($k$-regular)

A graph is **$k$-regular** if **every vertex has the exact same degree $k$**.

- A $2$-regular graph is a collection of disjoint cycles.
- A Complete Graph $K_n$ is $(n-1)$-regular.

```mermaid
graph LR
    %% 3-Regular Graph (each node has degree 3)
    subgraph 3-Regular Graph
    1((1)) --- 2((2))
    2((2)) --- 3((3))
    3((3)) --- 1((1))
    4((4)) --- 5((5))
    5((5)) --- 6((6))
    6((6)) --- 4((4))
    1 --- 4
    2 --- 5
    3 --- 6
    end
```


---

## 4. Bipartite Graph

A graph is **Bipartite** if its vertices $V$ can be split into two disjoint sets, say $V_1$ and $V_2$, such that:
- Every edge connects a vertex in $V_1$ to a vertex in $V_2$.
- **No** edges exist between vertices in the same set.

> [!TIP] Bipartite Rule of Thumb
> A graph is bipartite if and only if you can color its vertices using **exactly two colors** such that no two adjacent vertices share the same color.

### Complete Bipartite Graph ($K_{m, n}$)
A bipartite graph where every vertex in set $V_1$ (size $m$) is connected to every vertex in set $V_2$ (size $n$).
- Total number of edges: **$m \times n$**

```mermaid
graph LR
    subgraph Set V1
    A((A))
    B((B))
    end
    
    subgraph Set V2
    1((1))
    2((2))
    3((3))
    end

    %% Connections
    A --- 1
    A --- 2
    A --- 3
    B --- 1
    B --- 2
    B --- 3

    style A fill:#ff9999,stroke:#333
    style B fill:#ff9999,stroke:#333
    style 1 fill:#99ccff,stroke:#333
    style 2 fill:#99ccff,stroke:#333
    style 3 fill:#99ccff,stroke:#333
```

---

## 5. Trees (Acyclic Connected Graphs)

A **Tree** is a special type of graph that is **connected** and contains **no cycles** (acyclic).

- If a tree has $n$ vertices, it must have exactly **$n - 1$** edges.
- There is exactly one unique path between any two vertices in a tree.

```mermaid
graph TD
    Root((Root)) --> L1((Left Child))
    Root --> R1((Right Child))
    L1 --> L2_1((Leaf 1))
    L1 --> L2_2((Leaf 2))
    R1 --> R2_1((Leaf 3))
```

---

## 🧠 Test Your Knowledge

> [!NOTE] Bipartite Brainteaser
> Is a cycle graph with 5 vertices ($C_5$) bipartite? Explain why or why not.
> 
> <details>
> <summary><b>Reveal Answer</b></summary>
>
> **No!**
> - Try to color a 5-cycle ($C_5$) with two colors, Red (R) and Blue (B):
>   - Node 1: Red (R)
>   - Node 2: Blue (B)
>   - Node 3: Red (R)
>   - Node 4: Blue (B)
>   - Node 5: Red (R)
> - Now, since Node 5 is adjacent to Node 1, and both are colored Red, we have adjacent nodes of the same color. 
> - **General Rule**: A graph is bipartite **if and only if** it has no odd-length cycles. Since $C_5$ has length 5 (odd), it cannot be bipartite.
> </details>

---
[[Academic Notes/Graph Theory/Directed vs Undirected Graphs|⬅️ Previous: Directed vs. Undirected Graphs]] | [[Academic Notes/Graph Theory/index|🏠 Home]] | [[Academic Notes/Graph Theory/Graph Representations|Next Topic: Graph Representations ➡️]]
