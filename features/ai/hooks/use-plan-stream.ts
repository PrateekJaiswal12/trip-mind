"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { readPlanStream } from "@/features/ai/lib/read-plan-stream";

export function usePlanStream() {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [toolsUsed, setToolsUsed] = useState<string[]>([]);

  async function generatePlan(tripId: string) {
    setIsGenerating(true);
    setStreamingText("");
    setToolsUsed([]);

    try {
      const response = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripId }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to generate plan");
      }

      await readPlanStream(response, {
        onTool: (toolName) => {
          setToolsUsed((current) =>
            current.includes(toolName) ? current : [...current, toolName],
          );
        },
        onText: setStreamingText,
      });

      toast.success("Trip plan generated");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to generate plan",
      );
    } finally {
      setIsGenerating(false);
      setStreamingText("");
      setToolsUsed([]);
    }
  }

  return {
    generatePlan,
    isGenerating,
    streamingText,
    toolsUsed,
  };
}
