---
title: "🟢 Graph Basics & Terminology"
date: 2026-06-11
tags:
  - definitions
  - fundamentals
  - math
---

# 🟢 Graph Basics & Terminology

Before diving deeper, we need to speak the language of Graph Theory. This section covers the fundamental definitions, mathematics, and essential terms.

---

## 📐 What is a Graph?

Mathematically, a **Graph** $G$ is defined as an ordered pair:

$$G = (V, E)$$

Where:
- **$V$ (Vertices or Nodes)**: A set of objects/points.
- **$E$ (Edges or Links)**: A set of pairs representing connections between vertices.

### 📝 Example
Let's define a graph $G = (V, E)$ with:
- $V = \{1, 2, 3, 4\}$
- $E = \{(1, 2), (1, 3), (2, 3), (3, 4)\}$

Here is what this looks like visually:

```mermaid
graph LR
    1 --- 2
    1 --- 3
    2 --- 3
    3 --- 4
```

---

## 🗣️ Key Terminology

- **Adjacent Vertices (Neighbors)**: Two vertices are *adjacent* if they are connected by a direct edge.
  - *Example*: In the graph above, Node $1$ and Node $2$ are adjacent. Node $1$ and Node $4$ are **not** adjacent.
- **Incident Edge**: An edge is *incident* to the vertices it connects.
  - *Example*: Edge $(1, 2)$ is incident to Node $1$ and Node $2$.
- **Degree of a Vertex ($deg(v)$)**: The number of edges connected to vertex $v$.
  - Let's count degrees for our example graph:
    - $deg(1) = 2$
    - $deg(2) = 2$
    - $deg(3) = 3$
    - $deg(4) = 1$

---

## 🤝 The Handshaking Lemma

This is one of the most famous and fundamental theorems in graph theory.

> [!IMPORTANT] The Handshaking Lemma
> For any finite graph, the sum of degrees of all vertices is exactly **twice** the number of edges:
> 
> $$\sum_{v \in V} deg(v) = 2|E|$$

### 💡 Why is this true? (Intuition)
Imagine a party where people shake hands. Each handshake (edge) involves **two** hands (endpoints). If you ask everyone how many hands they shook (vertex degree) and sum them up, you will get double the total number of handshakes because you counted each handshake once for each of the two participants.

In our example graph:
- Sum of degrees: $deg(1) + deg(2) + deg(3) + deg(4) = 2 + 2 + 3 + 1 = 8$
- Number of edges $|E| = 4$
- Check: $8 = 2 \times 4$ (It works!)

### ⚠️ Critical Corollary
> The number of vertices with an **odd degree** in any graph must be **even**.
> *(You can't have an odd number of people at a party who have each shook hands an odd number of times!)*

---

## 🌀 Special Edges: Loops and Multiple Edges

Not all graphs are clean and simple. Sometimes edges do strange things:

1. **Self-Loop**: An edge that connects a vertex to itself. (Contributes **2** to the degree of that vertex).
2. **Multiple (Parallel) Edges**: Two or more edges connecting the same two vertices.

```mermaid
graph LR
    A((A)) ---|Edge 1| B((B))
    A ---|Edge 2| B
    B --- B
    
    linkStyle 2 stroke-width:2px,stroke;
    classDef loop fill:#f9f,stroke:#333;
```

---

## 🚶 Traversing a Graph: Walk vs. Path vs. Cycle

How do we move through a graph? The terms sound similar, but they have strict mathematical differences:

```mermaid
graph TD
    subgraph Walk
    W["Walk:<br>Any sequence of nodes and edges.<br>Repeats are allowed.<br>Example: A -> B -> C -> B -> D"]
    end
    subgraph Path
    P["Path:<br>A walk with NO REPEATED vertices.<br>Example: A -> B -> C -> D"]
    end
    subgraph Cycle
    C["Cycle:<br>A path that starts & ends at the same node.<br>Example: A -> B -> C -> A"]
    end
```

---

## 🧲 Connectivity

- **Connected Graph**: A graph where there is a path between *every* pair of vertices. You can get from any node to any other node.
- **Disconnected Graph**: A graph split into two or more separate components.

```mermaid
graph LR
    %% Connected Component 1
    subgraph Component 1
    A --- B
    B --- C
    C --- A
    end

    %% Connected Component 2
    subgraph Component 2
    D --- E
    end
```

---

## 🧠 Test Your Knowledge

> [!NOTE] Handshaking Lemma Challenge
> Can a simple graph exist with 5 vertices, where the degrees of the vertices are: $2, 3, 3, 4, 4$?
> 
> Reveal Answer
>
> **No!**
> - Let's count the number of vertices with an **odd degree**:
>   - Vertices with degree 3: **2** vertices (degrees 3 and 3).
>   - Let's check the sum of all degrees: $2 + 3 + 3 + 4 + 4 = 16$.
>   - The sum is even, and the number of odd-degree vertices (2) is even.
> - **Wait!** Can a *simple* graph exist with these degrees?
>   - Let's try to draw it. We have 5 vertices. The maximum degree a vertex can have in a simple graph with 5 vertices is 4 (since it can only connect to the 4 other vertices).
>   - Two vertices have degree 4, meaning they must both connect to *all* other vertices.
>   - If two vertices connect to all other vertices, then every vertex in the graph must have a degree of at least 2.
>   - Can we have degrees $2, 3, 3, 4, 4$? Yes! For example, let the vertices be $A, B, C, D, E$. Let $D$ and $E$ have degree 4 (connected to everyone). Then $A, B, C$ already have degree 2. Now we need two of them to have degree 3, so we add an edge between $B$ and $C$. Now $A$ has degree 2, $B$ has degree 3, $C$ has degree 3, $D$ has degree 4, and $E$ has degree 4.
>   - So yes, a simple graph with these degrees **can** exist! 


---
[[Academic Notes/Graph Theory/Königsberg Bridge Problem|⬅️ Previous: Königsberg Bridge Problem]] | [[Academic Notes/Graph Theory/index|🏠 Home]] | [[Academic Notes/Graph Theory/Directed vs Undirected Graphs|Next Topic: Directed vs. Undirected Graphs ➡️]]
