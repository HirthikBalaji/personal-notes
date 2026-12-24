---
title: "💻 Graph Representations"
date: 2026-06-11
tags:
  - representation
  - data-structures
  - coding
---

# 💻 Graph Representations

To write code that analyzes networks, we need to store graphs in computer memory. The two most popular data structures to represent graphs are **Adjacency Matrices** and **Adjacency Lists**.

Let’s explore both using this sample undirected graph:

```mermaid
graph LR
    0 --- 1
    0 --- 2
    1 --- 2
    2 --- 3
```

---

## 1. Adjacency Matrix

An **Adjacency Matrix** is a 2D array of size $V \times V$ (where $V$ is the number of vertices). 

- A cell at `matrix[i][j]` is **`1`** if there is an edge between vertex $i$ and vertex $j$.
- A cell is **`0`** if there is no edge.
- *Note*: For undirected graphs, the matrix is always **symmetric** along the diagonal.

### 📊 Matrix for our Sample Graph
Since $V = 4$, we have a $4 \times 4$ matrix:

| Node | 0 | 1 | 2 | 3 |
| :---: | :---: | :---: | :---: | :---: |
| **0** |  0  |  1  |  1  |  0  |
| **1** |  1  |  0  |  1  |  0  |
| **2** |  1  |  1  |  0  |  1  |
| **3** |  0  |  0  |  1  |  0  |

### 💻 Implementation

```python
# Python implementation of an Adjacency Matrix
class GraphMatrix:
    def __init__(self, num_vertices):
        self.matrix = [[0] * num_vertices for _ in range(num_vertices)]

    def add_edge(self, u, v):
        self.matrix[u][v] = 1
        self.matrix[v][u] = 1  # For undirected graph

# Usage for our sample:
g = GraphMatrix(4)
g.add_edge(0, 1)
g.add_edge(0, 2)
g.add_edge(1, 2)
g.add_edge(2, 3)
```

---

## 2. Adjacency List

An **Adjacency List** represents a graph as an array of lists. The index of the array represents a vertex, and each element in the list contains its neighboring vertices.

### 📝 List for our Sample Graph

```text
Node 0: [ 1, 2 ]
Node 1: [ 0, 2 ]
Node 2: [ 0, 1, 3 ]
Node 3: [ 2 ]
```

### 💻 Implementation

```javascript
// JavaScript implementation of an Adjacency List
class GraphList {
    constructor() {
        self.adjList = {};
    }

    addVertex(v) {
        self.adjList[v] = [];
    }

    addEdge(u, v) {
        self.adjList[u].push(v);
        self.adjList[v].push(u); // For undirected graph
    }
}

// Usage for our sample:
const g = new GraphList();
[0, 1, 2, 3].forEach(v => g.addVertex(v));
g.addEdge(0, 1);
g.addEdge(0, 2);
g.addEdge(1, 2);
g.addEdge(2, 3);
```

---

## ⚖️ Trade-off Comparison

Let $V$ be the number of vertices, and $E$ be the number of edges.

| Operation | Adjacency Matrix | Adjacency List | Winner |
| :--- | :---: | :---: | :--- |
| **Memory Space** | $O(V^2)$ | $O(V + E)$ | **Adjacency List** (especially for sparse graphs) |
| **Check if Edge $(u, v)$ Exists** | $O(1)$ | $O(\text{degree of } u)$ | **Adjacency Matrix** (constant time lookup) |
| **Find all Neighbors of $u$** | $O(V)$ | $O(\text{degree of } u)$ | **Adjacency List** |
| **Add a Vertex** | $O(V^2)$ (Requires resizing) | $O(1)$ | **Adjacency List** |
| **Add an Edge** | $O(1)$ | $O(1)$ | **Tie** |

---

## 💡 Summary: When to Use Which?

- **Sparse Graph** ($E \ll V^2$): Most nodes have very few connections (e.g., social networks). 
  - 👉 Use **Adjacency List** to save massive amounts of memory.
- **Dense Graph** ($E \approx V^2$): Almost all nodes are connected to each other.
  - 👉 Use **Adjacency Matrix** since memory is filled anyway and lookup is $O(1)$.

---

## 🧠 Test Your Knowledge

> [!NOTE] Representation Quiz
> If a social network has **1 million users** and each user has an **average of 150 friends**, which representation should you use, and why?
> 
> <details>
> <summary><b>Reveal Answer</b></summary>
>
> **Adjacency List!**
> - If you used an **Adjacency Matrix**:
>   - Size: $1,000,000 \times 1,000,000 = 1,000,000,000,000$ cells (1 Trillion entries!).
>   - Even if each cell is just 1 byte, that would require **1 Terabyte** of RAM!
> - If you used an **Adjacency List**:
>   - Size: $1,000,000$ list heads + $150,000,000$ friendship entries.
>   - This requires only a few megabytes of RAM, fitting easily on a smartphone or small server.
> - This is a classic example of a **sparse graph**, where the Adjacency List is overwhelmingly superior.
> </details>

---
[[Academic Notes/Graph Theory/Classification of Graphs|⬅️ Previous: Classification of Graphs]] | [[Academic Notes/Graph Theory/index|🏠 Home]]
