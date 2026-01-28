import { getUpstreamNodes, getLineageGraph } from "../src/graph/node-traversal";

describe("node-traversal", () => {
  describe("getUpstreamNodes", () => {
    it("should return empty array when node not found", async () => {
      const result = await getUpstreamNodes("non-existent-node");
      expect(result).toEqual([]);
    });

    it("should respect maxDepth parameter", async () => {
      const result = await getUpstreamNodes("some-node", 5);
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("getLineageGraph", () => {
    it("should return empty array when node not found", async () => {
      const result = await getLineageGraph("non-existent-node");
      expect(result).toEqual([]);
    });

    it("should handle includeMetadata flag", async () => {
      const withMetadata = await getLineageGraph("some-node", true);
      const withoutMetadata = await getLineageGraph("some-node", false);

      expect(Array.isArray(withMetadata)).toBe(true);
      expect(Array.isArray(withoutMetadata)).toBe(true);
    });
  });
});
