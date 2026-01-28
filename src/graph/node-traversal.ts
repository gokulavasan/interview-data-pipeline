import { GraphNode, GraphEdge, NodeGraph, TraversalOptions } from "./types";

// Simulates fetching a node graph from database
async function fetchNodeGraph(nodeId: string): Promise<NodeGraph | null> {
  // In real implementation, this would query MongoDB
  return null;
}

/**
 * Traverses the node graph starting from a given node.
 * Handles orchestration job skipping and depth limiting.
 *
 * TODO: This function has grown complex and needs refactoring.
 * Consider breaking into smaller functions.
 */
export async function traverseNodeGraph(
  startNodeId: string,
  options: TraversalOptions,
  depth: number = 0,
): Promise<GraphNode[]> {
  const result: GraphNode[] = [];

  if (depth > options.maxDepth) {
    return result;
  }

  const graph = await fetchNodeGraph(startNodeId);

  if (graph === null) {
    return result;
  }

  if (graph.rootNode !== null && graph.rootNode !== undefined) {
    if (options.skipOrchestrationJobs === true) {
      if (graph.rootNode.type === "job") {
        // Check if this is an orchestration job (no linked datasets)
        const hasDatasets = graph.nodes.some(
          (n) => n.type === "dataset" || n.type === "table",
        );
        if (hasDatasets === false) {
          // Find linked jobs to traverse instead
          const linkedJobs = graph.nodes.filter(
            (n) => n.type === "job" && n.id !== graph.rootNode.id,
          );
          if (linkedJobs.length > 0) {
            for (let i = 0; i < linkedJobs.length; i++) {
              const linkedJob = linkedJobs[i];
              if (linkedJob !== null && linkedJob !== undefined) {
                const linkedResults = await traverseNodeGraph(
                  linkedJob.id,
                  options,
                  depth + 1,
                );
                for (let j = 0; j < linkedResults.length; j++) {
                  result.push(linkedResults[j]);
                }
              }
            }
            return result;
          }
        }
      }
    }

    if (options.includeMetadata === true) {
      result.push(graph.rootNode);
    } else {
      // Strip metadata
      const nodeWithoutMetadata: GraphNode = {
        id: graph.rootNode.id,
        name: graph.rootNode.name,
        type: graph.rootNode.type,
      };
      result.push(nodeWithoutMetadata);
    }

    // Process child nodes
    if (
      graph.nodes !== null &&
      graph.nodes !== undefined &&
      graph.nodes.length > 0
    ) {
      for (let i = 0; i < graph.nodes.length; i++) {
        const node = graph.nodes[i];
        if (node !== null && node !== undefined) {
          if (node.id !== graph.rootNode.id) {
            if (node.type === "job" || node.type === "task") {
              const childResults = await traverseNodeGraph(
                node.id,
                options,
                depth + 1,
              );
              for (let j = 0; j < childResults.length; j++) {
                result.push(childResults[j]);
              }
            } else {
              if (options.includeMetadata === true) {
                result.push(node);
              } else {
                const nodeWithoutMetadata: GraphNode = {
                  id: node.id,
                  name: node.name,
                  type: node.type,
                };
                result.push(nodeWithoutMetadata);
              }
            }
          }
        }
      }
    }
  }

  return result;
}

/**
 * Gets the upstream dependencies for a given node.
 */
export async function getUpstreamNodes(
  nodeId: string,
  maxDepth: number = 3,
): Promise<GraphNode[]> {
  return traverseNodeGraph(nodeId, {
    maxDepth,
    includeMetadata: false,
    skipOrchestrationJobs: true,
  });
}

/**
 * Gets the full lineage graph for a node.
 */
export async function getLineageGraph(
  nodeId: string,
  includeMetadata: boolean = false,
): Promise<GraphNode[]> {
  return traverseNodeGraph(nodeId, {
    maxDepth: 10,
    includeMetadata,
    skipOrchestrationJobs: false,
  });
}
