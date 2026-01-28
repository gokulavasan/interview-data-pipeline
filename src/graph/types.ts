export interface GraphNode {
  id: string;
  name: string;
  type: "dataset" | "table" | "job" | "task";
  metadata?: Record<string, unknown>;
}

export interface GraphEdge {
  sourceId: string;
  targetId: string;
  relationship: "depends_on" | "produces" | "consumes";
}

export interface NodeGraph {
  rootNode: GraphNode;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface TraversalOptions {
  maxDepth: number;
  includeMetadata: boolean;
  skipOrchestrationJobs: boolean;
}
