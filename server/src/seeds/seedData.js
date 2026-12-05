export const sampleCourses = [
  {
    title: 'Data Structures & Algorithms Mastery',
    slug: 'data-structures-algorithms-mastery',
    description:
      'Build rock-solid algorithmic intuition for technical interviews and high-performance engineering. Master time/space complexity, hash tables, trees, graphs, and dynamic programming with clear mental models and code walkthroughs.',
    category: 'Computer Science',
    difficulty: 'Intermediate',
    thumbnail:
      'https://images.unsplash.com/photo-1516116216624-53e697fedbea?auto=format&fit=crop&w=1000&q=80',
    instructor: {
      name: 'Dr. Elena Rostova',
      title: 'Principal Algorithms Engineer',
    },
    estimatedHours: 14,
    tags: ['Algorithms', 'DSA', 'Interviews', 'Problem Solving'],
    modules: [
      {
        title: 'Module 1: Asymptotic Analysis & Linear Structures',
        description: 'Analyze algorithm efficiency using Big-O notation and master sliding windows and hash maps.',
        order: 1,
        lessons: [
          {
            title: 'Big-O Notation & Complexity Trade-offs',
            order: 1,
            durationMinutes: 18,
            videoUrl: 'https://www.youtube.com/embed/BgLTDT03QtU',
            keyConcepts: ['Time Complexity', 'Space Complexity', 'Amortized Analysis', 'Big-O vs Omega vs Theta'],
            content: `## Understanding Big-O Notation

Big-O notation describes the **upper bound** of an algorithm's growth rate as the input size $n$ approaches infinity. Rather than measuring exact wall-clock milliseconds (which depend on CPU, compiler, and background load), Big-O lets us compare structural efficiency.

### Common Complexity Classes
1. **$O(1)$ Constant Time**: Array index lookup, hash map insertion (average case).
2. **$O(\\log n)$ Logarithmic Time**: Binary search on a sorted array, balanced BST operations.
3. **$O(n)$ Linear Time**: Single-pass array traversal, two-pointer scans.
4. **$O(n \\log n)$ Linearithmic Time**: Merge Sort, Quick Sort (average), Heap Sort.
5. **$O(n^2)$ Quadratic Time**: Nested loops comparing every pair of elements.

### Space-Time Trade-offs
Frequently, you can reduce time complexity from $O(n^2)$ to $O(n)$ by investing $O(n)$ extra memory via a **Hash Map**.

\`\`\`javascript
// Two Sum in O(n) time and O(n) space
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    seen.set(nums[i], i);
  }
  return [];
}
\`\`\`

### Key Rule of Thumb
- Drop constant factors: $O(2n + 5) \\rightarrow O(n)$.
- Keep only the dominant term: $O(n^2 + n \\log n) \\rightarrow O(n^2)$.
- Always check **both** best/average and worst-case inputs (e.g., hash collisions or unbalanced recursion).`,
          },
          {
            title: 'Sliding Window & Two Pointers Pattern',
            order: 2,
            durationMinutes: 22,
            videoUrl: 'https://www.youtube.com/embed/p-ss2JNynEY',
            keyConcepts: ['Fixed Window', 'Dynamic Window', 'Two Pointers', 'Contiguous Subarrays'],
            content: `## Sliding Window & Two Pointers

Many array and string problems ask for an optimal **contiguous subarray** or **substring**. A naive brute-force solution checks every $(i, j)$ pair in $O(n^2)$ time. The **Sliding Window** technique maintains a running window $[left, right]$ and shifts pointers monotonically so each element is visited at most twice: **$O(n)$ time**.

### When to Use Sliding Window
- Finding the longest/shortest substring with at most $k$ distinct characters.
- Maximum sum subarray of size $k$ (fixed window).
- Smallest subarray whose sum is $\\ge S$ (dynamic window).

\`\`\`python
def length_of_longest_substring(s: str) -> int:
    last_seen = {}
    left = 0
    best = 0

    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)

    return best
\`\`\`

### Two Pointers on Sorted Data
When the input is **sorted** (or can be sorted in $O(n \\log n)$), placing one pointer at the start and one at the end allows us to eliminate half the search space or shrink toward a target in $O(n)$ without extra memory.`,
          },
        ],
      },
      {
        title: 'Module 2: Trees, Graphs & Dynamic Programming',
        description: 'Traverse hierarchical and networked data with BFS/DFS and optimize overlapping subproblems.',
        order: 2,
        lessons: [
          {
            title: 'BFS vs DFS: Graph & Tree Traversals',
            order: 1,
            durationMinutes: 25,
            videoUrl: 'https://www.youtube.com/embed/pcKY4hjDrxk',
            keyConcepts: ['Breadth-First Search', 'Depth-First Search', 'Queue vs Stack', 'Shortest Path'],
            content: `## Breadth-First Search (BFS) vs Depth-First Search (DFS)

Graphs model relationships: social networks, dependency trees, road maps, and state transitions. Choosing between **BFS** and **DFS** depends on the problem goal.

### BFS (Level-Order, Queue-Based)
- Explores neighbors layer by layer from a source node.
- **Guarantees the shortest path** in unweighted graphs.
- Time complexity: $O(V + E)$, Space: $O(V)$.

### DFS (Path-First, Recursion/Stack-Based)
- Explores as deep as possible along each branch before backtracking.
- Ideal for cycle detection, topological sorting, connected components, and path enumeration.

\`\`\`javascript
function bfsShortestPath(graph, start, target) {
  const queue = [[start, 0]];
  const visited = new Set([start]);

  while (queue.length > 0) {
    const [node, dist] = queue.shift();
    if (node === target) return dist;

    for (const neighbor of graph[node] || []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([neighbor, dist + 1]);
      }
    }
  }
  return -1;
}
\`\`\`

Always track a \`visited\` set in cyclic graphs to prevent infinite loops!`,
          },
          {
            title: 'Dynamic Programming: Memoization & Tabulation',
            order: 2,
            durationMinutes: 28,
            videoUrl: 'https://www.youtube.com/embed/oBt53YbR9Kk',
            keyConcepts: ['Optimal Substructure', 'Overlapping Subproblems', 'Top-Down Memoization', 'Bottom-Up Tabulation'],
            content: `## Dynamic Programming (DP)

Dynamic Programming transforms exponential recursive search into polynomial-time algorithms whenever a problem exhibits:
1. **Optimal Substructure**: An optimal solution can be built from optimal solutions to subproblems.
2. **Overlapping Subproblems**: The same subproblem states are recomputed repeatedly.

### The 4-Step DP Framework
1. **Define the state**: What does \`dp[i]\` or \`dp[i][w]\` represent in plain English?
2. **Write the recurrence relation**: How does \`dp[i]\` depend on smaller subproblems?
3. **Identify base cases**: What are the smallest trivial inputs?
4. **Determine iteration order** (for bottom-up) or add a cache (for top-down memoization).

\`\`\`python
# 0/1 Knapsack (1D Space-Optimized Tabulation)
def knapsack(weights, values, capacity):
    dp = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for c in range(capacity, w - 1, -1):
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[capacity]
\`\`\`

Notice the reverse loop \`range(capacity, w - 1, -1)\`: iterating backward guarantees each item is used at most once.`,
          },
        ],
      },
    ],
  },
  {
    title: 'Full-Stack Web Development with React & Node.js',
    slug: 'full-stack-web-dev-react-nodejs',
    description:
      'Go from component architecture to production REST APIs. Learn modern React hooks, Tailwind CSS responsive design, Express middleware, MongoDB schemas, and secure JWT/SSO authentication.',
    category: 'Web Development',
    difficulty: 'Beginner',
    thumbnail:
      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=80',
    instructor: {
      name: 'Marcus Chen',
      title: 'Staff Full-Stack Architect',
    },
    estimatedHours: 16,
    tags: ['React', 'Node.js', 'Express', 'MongoDB', 'REST API'],
    modules: [
      {
        title: 'Module 1: Modern React & Component Architecture',
        description: 'Build predictable, composable UIs with React hooks, state lifting, and clean data fetching.',
        order: 1,
        lessons: [
          {
            title: 'React Hooks, State & Effect Lifecycle',
            order: 1,
            durationMinutes: 20,
            videoUrl: 'https://www.youtube.com/embed/TNhaISOUy6Q',
            keyConcepts: ['useState', 'useEffect', 'Derived State', 'Cleanup Functions'],
            content: `## Mastering React Hooks & Component State

React models your UI as a pure function of state: $UI = f(state)$. Instead of imperatively mutating DOM nodes, you update state and let React reconcile changes efficiently.

### Best Practices for \`useState\` and \`useEffect\`
- **Prefer derived values** over redundant state. If \`fullName\` can be computed from \`firstName\` and \`lastName\`, compute it during render.
- **Always clean up side effects** (event listeners, timers, AbortControllers) inside \`useEffect\`'s return callback.
- **Avoid stale closures** by using functional state updates \`setCount(prev => prev + 1)\`.

\`\`\`jsx
import { useEffect, useState } from 'react';
import axios from 'axios';

export function CourseList() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    axios
      .get('/api/courses', { signal: controller.signal })
      .then((res) => setCourses(res.data.courses))
      .catch((err) => {
        if (!axios.isCancel(err)) console.error(err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  if (loading) return <p>Loading courses...</p>;
  return <div>{courses.length} courses available</div>;
}
\`\`\``,
          },
          {
            title: 'Client-Side Routing & Protected Routes',
            order: 2,
            durationMinutes: 18,
            videoUrl: 'https://www.youtube.com/embed/Ul3y1LXxzdU',
            keyConcepts: ['React Router v6', 'Protected Route Wrapper', 'Dynamic Params', 'Auth Guards'],
            content: `## Client-Side Routing & Auth Guards

Single-Page Applications (SPAs) manage navigation seamlessly without full page reloads using React Router.

### Protecting Private Views
Wrap private routes (such as dashboards and course players) in a guard component that checks authentication state before rendering:
1. While authentication is loading, display a non-jarring spinner.
2. If unauthenticated, redirect to \`/sign-in\` while preserving the intended destination.
3. Always pair frontend route guards with **backend authorization middleware**, because client-side checks are for UX—not security!`,
          },
        ],
      },
      {
        title: 'Module 2: Express REST APIs & MongoDB Persistence',
        description: 'Design layered REST endpoints, Mongoose models, validation, and authentication middleware.',
        order: 2,
        lessons: [
          {
            title: 'RESTful API Design & Express Middleware',
            order: 1,
            durationMinutes: 24,
            videoUrl: 'https://www.youtube.com/embed/SccSCuHhOw0',
            keyConcepts: ['Middleware Pipeline', 'HTTP Status Codes', 'Error Handling', 'Separation of Concerns'],
            content: `## Designing Clean Express REST APIs

An Express application is essentially a pipeline of **middleware functions** \`(req, res, next)\` that inspect, enrich, validate, or respond to HTTP requests.

### Recommended Folder Architecture
- \`/models\`: Mongoose schemas & database invariants.
- \`/routes\`: URL path mappings and middleware attachment.
- \`/controllers\`: Request parsing, calling services, formatting HTTP responses.
- \`/services\`: Pure business logic and external SDK calls (e.g., Groq AI, email).

\`\`\`javascript
// Centralized error middleware (must have 4 parameters)
export function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal Server Error',
  });
}
\`\`\`

Use semantic HTTP status codes: \`200\` OK, \`201\` Created, \`400\` Bad Request, \`401\` Unauthorized, \`404\` Not Found, \`429\` Rate Limited.`,
          },
          {
            title: 'Mongoose Modeling & Real-Time Progress Updates',
            order: 2,
            durationMinutes: 20,
            videoUrl: 'https://www.youtube.com/embed/DZBGEVgL2eE',
            keyConcepts: ['Embedded vs Referenced Schemas', 'Compound Indexes', 'Atomic Updates', 'Upsert'],
            content: `## Data Modeling with Mongoose

In MongoDB, choose between **embedding** and **referencing** based on access patterns:
- **Embed** modules and lessons inside a \`Course\` document because a course page always loads its syllabus together.
- **Reference** \`User\` and \`Course\` inside a \`Progress\` collection with a compound unique index \`{ clerkId: 1, courseId: 1 }\` so user progress scales independently of course catalog size.

Use atomic array operators like \`$addToSet\` or idempotent array checks before recalculating \`completionPercentage\` to avoid duplicate lesson entries on double-clicks.`,
          },
        ],
      },
    ],
  },
  {
    title: 'Machine Learning Basics',
    slug: 'machine-learning-basics',
    description:
      'Demystify machine learning from first principles. Understand linear & logistic regression, gradient descent, overfitting vs generalization, evaluation metrics, and neural network building blocks.',
    category: 'Artificial Intelligence',
    difficulty: 'Intermediate',
    thumbnail:
      'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1000&q=80',
    instructor: {
      name: 'Prof. Aarav Patel',
      title: 'ML Research Lead',
    },
    estimatedHours: 12,
    tags: ['Machine Learning', 'Python', 'Statistics', 'Neural Networks'],
    modules: [
      {
        title: 'Module 1: Supervised Learning & Optimization',
        description: 'Learn how models map features to continuous or categorical targets via loss minimization.',
        order: 1,
        lessons: [
          {
            title: 'Linear Regression & Gradient Descent',
            order: 1,
            durationMinutes: 22,
            videoUrl: 'https://www.youtube.com/embed/nk2CQITm_eo',
            keyConcepts: ['Mean Squared Error', 'Gradient Descent', 'Learning Rate', 'Feature Scaling'],
            content: `## Linear Regression & Gradient Descent

Supervised learning predicts a target $y$ from input features $x$. In linear regression, our hypothesis is:

$$\\hat{y} = w \\cdot x + b$$

To measure how wrong our predictions are, we minimize the **Mean Squared Error (MSE)** loss:

$$L(w, b) = \\frac{1}{n} \\sum_{i=1}^{n} (\\hat{y}_i - y_i)^2$$

### Gradient Descent Update Rule
We iteratively nudge weights in the opposite direction of the gradient:
$$w := w - \\alpha \\frac{\\partial L}{\\partial w}$$

Where $\\alpha$ is the **learning rate**:
- Too small $\\rightarrow$ painfully slow convergence.
- Too large $\\rightarrow$ loss oscillates or diverges to infinity.
- **Pro Tip**: Always standardize numerical features (zero mean, unit variance) so gradient descent takes smooth, direct steps.`,
          },
          {
            title: 'Bias-Variance Trade-off & Cross-Validation',
            order: 2,
            durationMinutes: 19,
            videoUrl: 'https://www.youtube.com/embed/EuBBz3bI-aA',
            keyConcepts: ['Underfitting (High Bias)', 'Overfitting (High Variance)', 'Train/Val/Test Split', 'Regularization'],
            content: `## Generalization: Bias vs. Variance

A model that memorizes training noise fails on unseen production data.
- **High Bias (Underfitting)**: Model is too simple to capture underlying patterns (high train error AND high validation error).
- **High Variance (Overfitting)**: Model fits training data nearly perfectly (low train error) but performs poorly on validation data (high validation error).

### Remedies for Overfitting
1. Collect more diverse training data.
2. Apply **L2 (Ridge)** or **L1 (Lasso)** regularization to penalize overly large weights.
3. Use **$k$-Fold Cross-Validation** to estimate out-of-sample performance reliably without leaking test data.`,
          },
        ],
      },
      {
        title: 'Module 2: Classification & Neural Networks',
        description: 'Evaluate classifiers beyond accuracy and build intuition for multi-layer perceptrons.',
        order: 2,
        lessons: [
          {
            title: 'Precision, Recall, F1 & ROC-AUC',
            order: 1,
            durationMinutes: 20,
            videoUrl: 'https://www.youtube.com/embed/4jRBRDbJemM',
            keyConcepts: ['Confusion Matrix', 'Precision vs Recall', 'F1 Score', 'Class Imbalance'],
            content: `## Evaluating Classifiers Properly

If 99% of transactions are legitimate and 1% are fraud, a dummy classifier predicting "legitimate" every time achieves **99% accuracy**—yet catches zero fraud!

### Better Metrics from the Confusion Matrix
- **Precision**: $\\frac{TP}{TP + FP}$ — Of everything flagged positive, how much was actually positive? (Crucial when false alarms are costly, e.g., spam filters).
- **Recall**: $\\frac{TP}{TP + FN}$ — Of all actual positives, how many did we catch? (Crucial for medical diagnosis or fraud).
- **F1 Score**: Harmonic mean of Precision and Recall: $2 \\cdot \\frac{P \\cdot R}{P + R}$.`,
          },
          {
            title: 'Introduction to Neural Networks & Backpropagation',
            order: 2,
            durationMinutes: 26,
            videoUrl: 'https://www.youtube.com/embed/aircAruvnKk',
            keyConcepts: ['Activation Functions (ReLU, Sigmoid)', 'Forward Pass', 'Backpropagation', 'Chain Rule'],
            content: `## How Neural Networks Learn

Stacking linear layers without nonlinearities collapses into a single linear transformation. **Activation functions** like **ReLU** ($\\max(0, z)$) enable networks to approximate complex, non-linear decision boundaries.

### The Training Loop
1. **Forward Pass**: Inputs flow through weighted layers + activations to produce predictions.
2. **Loss Calculation**: Measure discrepancy between predictions and ground truth (e.g., Cross-Entropy Loss).
3. **Backpropagation**: Apply the **chain rule** of calculus backward from the output layer to compute gradients for every weight.
4. **Optimizer Step**: Update weights using SGD or Adam.`,
          },
        ],
      },
    ],
  },
  {
    title: 'System Design & Cloud Architecture',
    slug: 'system-design-cloud-architecture',
    description:
      'Design resilient, planet-scale distributed systems. Explore load balancing, Redis caching strategies, database sharding, rate limiting, and event-driven microservices.',
    category: 'Cloud & Architecture',
    difficulty: 'Advanced',
    thumbnail:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80',
    instructor: {
      name: 'Sofia Alvarez',
      title: 'Distinguished Cloud Architect',
    },
    estimatedHours: 10,
    tags: ['System Design', 'Distributed Systems', 'Caching', 'Scalability'],
    modules: [
      {
        title: 'Module 1: Scalability, Caching & Rate Limiting',
        description: 'Scale read/write workloads horizontally and protect downstream services from traffic spikes.',
        order: 1,
        lessons: [
          {
            title: 'Caching Patterns: Cache-Aside, Write-Through & Eviction',
            order: 1,
            durationMinutes: 21,
            videoUrl: 'https://www.youtube.com/embed/U3RkDLtS7uY',
            keyConcepts: ['Cache-Aside', 'TTL & Invalidation', 'Thundering Herd', 'LRU Eviction'],
            content: `## Caching at Scale

Reading from RAM (Redis/Memcached) takes sub-millisecond latency compared to disk-backed databases.

### Core Caching Patterns
- **Cache-Aside (Lazy Loading)**: Application checks cache first; on miss, reads DB, populates cache, and returns data. Resilient to cache outages.
- **Write-Through**: Application writes to cache and DB synchronously. Strong consistency at the cost of write latency.
- **Mitigating Cache Stampede**: Use request coalescing (singleflight) or jittered TTLs so thousands of concurrent requests don't slam the database simultaneously when a hot key expires.`,
          },
          {
            title: 'Distributed Rate Limiting Algorithms',
            order: 2,
            durationMinutes: 23,
            videoUrl: 'https://www.youtube.com/embed/FU4WlwfS3G0',
            keyConcepts: ['Token Bucket', 'Sliding Window Log', 'Redis Atomic Lua', '429 Too Many Requests'],
            content: `## Protecting APIs with Rate Limiting

Rate limiters prevent abuse, absorb traffic bursts, and guarantee fair usage across tenants—especially critical around expensive LLM endpoints!

### Popular Algorithms
1. **Token Bucket**: Tokens refill at rate $r$ up to capacity $b$. Allows controlled bursts while enforcing an average rate.
2. **Sliding Window Counter**: Combines fixed-window counters weighted by overlap percentage—memory efficient and smooths boundary spikes.

In distributed Node.js clusters, store counters centrally in **Redis** using atomic \`INCR\` + \`EXPIRE\` or Lua scripts rather than in-process memory.`,
          },
        ],
      },
    ],
  },
];
