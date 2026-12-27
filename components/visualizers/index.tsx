"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { VisualizerId } from "@/lib/types";

const loading = () => <div role="status" className="h-48 animate-pulse rounded-lg bg-surface-2"><span className="sr-only">Loading visualizer</span></div>;
const ml = (name: "RegressionLab" | "ClassificationLab" | "KMeansLab" | "OverfittingLab") => dynamic(() => import("./ml").then((m) => m[name]), { loading });

const components: Record<VisualizerId, ComponentType> = {
  "sorting": dynamic(() => import("./sorting").then((m) => m.SortingVisualizer), { loading }),
  "searching": dynamic(() => import("./searching").then((m) => m.SearchingVisualizer), { loading }),
  "graph": dynamic(() => import("./graph").then((m) => m.GraphVisualizer), { loading }),
  "stack-queue": dynamic(() => import("./stack-queue").then((m) => m.StackQueueVisualizer), { loading }),
  "scheduling": dynamic(() => import("./scheduling").then((m) => m.SchedulingSimulator), { loading }),
  "paging": dynamic(() => import("./memory").then((m) => m.PagingSimulator), { loading }),
  "allocation": dynamic(() => import("./memory").then((m) => m.AllocationSimulator), { loading }),
  "deadlock": dynamic(() => import("./deadlock").then((m) => m.DeadlockVisualizer), { loading }),
  "regression": ml("RegressionLab"),
  "classification": ml("ClassificationLab"),
  "kmeans": ml("KMeansLab"),
  "overfitting": ml("OverfittingLab"),
};
export function Visualizer({ id }: { id: VisualizerId }) { const Component = components[id]; return <Component />; }
