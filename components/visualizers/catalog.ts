import type { VisualizerId } from "@/lib/types";

export const visualizers: Record<VisualizerId, { title: string; blurb: string; lesson: string }> = {
  "sorting": { title: "Sorting algorithms", blurb: "Step through five sorts and count the work.", lesson: "dsa/sorting" },
  "searching": { title: "Linear vs binary search", blurb: "See the search range shrink.", lesson: "dsa/searching" },
  "graph": { title: "BFS and DFS", blurb: "Follow the queue or stack through a graph.", lesson: "dsa/bfs-and-dfs" },
  "stack-queue": { title: "Stack vs queue", blurb: "Add and remove items.", lesson: "dsa/stacks-and-queues" },
  "scheduling": { title: "CPU scheduling", blurb: "Your processes, five policies, a Gantt chart.", lesson: "operating-systems/cpu-scheduling" },
  "paging": { title: "Page replacement", blurb: "FIFO, LRU and Optimal, fault by fault.", lesson: "operating-systems/page-replacement" },
  "allocation": { title: "Memory allocation", blurb: "First, best and worst fit.", lesson: "operating-systems/memory-allocation" },
  "deadlock": { title: "Deadlock graph", blurb: "Assign resources and find the cycle.", lesson: "operating-systems/deadlocks" },
  "regression": { title: "Linear regression", blurb: "Move the line, then let it train.", lesson: "machine-learning/linear-regression" },
  "classification": { title: "Confusion matrix", blurb: "Slide the threshold and watch mistakes change.", lesson: "machine-learning/model-evaluation" },
  "kmeans": { title: "K-Means clustering", blurb: "Assign, move, repeat.", lesson: "machine-learning/k-means" },
  "overfitting": { title: "Overfitting", blurb: "Compare train and test error.", lesson: "machine-learning/overfitting" },
};
