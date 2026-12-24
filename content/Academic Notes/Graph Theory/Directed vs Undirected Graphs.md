---
title: "➡️ Directed vs Undirected Graphs"
date: 2026-06-11
tags:
  - directed-graphs
  - undirected-graphs
  - basics
---

# ➡️ Directed vs Undirected Graphs

Graphs can be categorized by whether their connections have a specific direction or not. This distinction changes how we traverse the network and how we analyze vertex relationships.

---

## 🆚 Core Difference

| Feature | Undirected Graph | Directed Graph (Digraph) |
| :--- | :--- | :--- |
| **Edge Type** | Unordered pairs: $\{u, v\}$ (bidirectional) | Ordered pairs: $(u, v)$ (unidirectional) |
| **Visual representation** | Simple lines | Arrows showing direction |
| **Real-world Analogy** | Two-way street, Facebook friendships | One-way street, Twitter followers, Web links |
| **Degree Count** | Single degree: $deg(v)$ | Split into In-Degree ($deg^-$) & Out-Degree ($deg^+$) |

---

## 🎨 Visual Comparison

### 1. Undirected Graph
An edge between $A$ and $B$ means you can travel from $A \rightarrow B$ **and** from $B \rightarrow A$.

```mermaid
graph LR
    A((A)) --- B((B))
    B --- C((C))
    C --- A
```

### 2. Directed Graph (Digraph)
An edge pointing from $A \rightarrow B$ means you can **only** travel from $A \rightarrow B$, not the other way around (unless there is a separate edge pointing from $B \rightarrow A$).

```mermaid
graph LR
    A((A)) --> B((B))
    B --> C((C))
    C --> A
    A --> C
```

---

## 🌡️ Degrees in Directed Graphs

In directed graphs, we must distinguish between incoming and outgoing connections.

- **In-Degree ($deg^-(v)$)**: The number of edges pointing **into** vertex $v$. (How many arrows point *at* $v$).
- **Out-Degree ($deg^+(v)$)**: The number of edges pointing **out** of vertex $v$. (How many arrows point *away* from $v$).

```mermaid
graph RL
    A((A)) --> B((B))
    A --> C((C))
    B --> C
    C --> C

    style A fill:#bfb,stroke:#333
    style B fill:#fbf,stroke:#333
    style C fill:#fbb,stroke:#333
```

Let's calculate the degrees for the graph above:
- **Node A**:
  - In-degree: $deg^-(A) = 0$ (Source node)
  - Out-degree: $deg^+(A) = 2$
- **Node B**:
  - In-degree: $deg^-(B) = 1$
  - Out-degree: $deg^+(B) = 1$
- **Node C**:
  - In-degree: $deg^-(C) = 3$ (one from A, one from B, and one self-loop)
  - Out-degree: $deg^+(C) = 1$ (the self-loop)

---

## 🤝 The Directed Handshaking Lemma

Since every directed edge has exactly one starting point (outflow) and one ending point (inflow), we get a neat theorem:

> [!IMPORTANT] Directed Handshaking Lemma
> In any directed graph, the sum of all in-degrees is equal to the sum of all out-degrees, which is equal to the total number of edges:
> 
> $$\sum_{v \in V} deg^-(v) = \sum_{v \in V} deg^+(v) = |E|$$

Let's check this on our diagram above (which has 4 edges: $A \rightarrow B$, $A \rightarrow C$, $B \rightarrow C$, and $C \rightarrow C$):
- Sum of in-degrees: $0 (A) + 1 (B) + 3 (C) = 4$
- Sum of out-degrees: $2 (A) + 1 (B) + 1 (C) = 4$
- Total edges: $4$
- Check: $4 = 4 = 4$ (Perfect!)

---

## 🧠 Test Your Knowledge

> [!NOTE] Degrees of a Web Network
> Imagine a small internet of 4 web pages ($P_1, P_2, P_3, P_4$). 
> - $P_1$ links to $P_2$ and $P_3$.
> - $P_2$ links to $P_3$.
> - $P_3$ links to $P_4$ and back to $P_1$.
> - $P_4$ has no outgoing links.
> 
> What is the **in-degree** and **out-degree** of $P_3$?
> 
> <details> 
> Let's analyze the links:
> - Links to $P_3$ (incoming): from $P_1$ and from $P_2$. 
>   - **In-Degree $deg^-(P_3) = 2$**
> - Links from $P_3$ (outgoing): to $P_4$ and to $P_1$.
>   - **Out-Degree $deg^+(P_3) = 2$**
> </details>

---
[[Academic Notes/Graph Theory/Graph Basics & Terminology|⬅️ Previous: Graph Basics & Terminology]] | [[Academic Notes/Graph Theory/index|🏠 Home]] | [[Academic Notes/Graph Theory/Classification of Graphs|Next Topic: Classification of Graphs ➡️]]
