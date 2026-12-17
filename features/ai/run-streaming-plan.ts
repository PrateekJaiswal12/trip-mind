import { run } from "@openai/agents";
import { eq } from "drizzle-orm";

import { trip } from "@/db/trip-schema";
import { db } from "@/db/drizzle";
import { travelPlannerAgent } from "@/features/ai/agents/travel-planner-agent";
import type { TripContext, TripDetails } from "@/features/ai/context";
import { parsePlanFromText } from "@/features/ai/lib/parse-plan";

export type PlanStreamEvent =
  | { type: "tool"; name: string }
  | { type: "text"; delta: string };

function encodeEvent(event: PlanStreamEvent) {
  return new TextEncoder().encode(`${JSON.stringify(event)}\n`);
}

function getToolName(item: {
  type?: string;
  rawItem?: { type?: string; name?: string };
}) {
  if (
    item.type === "tool_call_item" &&
    item.rawItem?.type === "function_call" &&
    item.rawItem.name
  ) {
    return item.rawItem.name;
  }

  return null;
}

function buildTripPrompt(details: TripDetails) {
  return `Plan a trip with these details:

- Origin: ${details.origin}
- Destination: ${details.destination}
- Start date: ${details.startDate}
- Duration: ${details.days} days
- Total budget: $${details.budget} USD
- Preferences: ${details.preferences ?? "None specified"}

Search for flights and hotels, then produce the final itinerary JSON.`;
}

async function saveTripPlan(tripId: string, plan: object) {
  await db
    .update(trip)
    .set({
      plan,
      status: "planned",
    })
    .where(eq(trip.id, tripId));
}

export async function runStreamingTripPlan(
  tripDetails: TripDetails,
  context: TripContext,
) {
  const agentStream = await run(
    travelPlannerAgent,
    buildTripPrompt(tripDetails),
    {
      stream: true,
      context,
    },
  );

  let assistantReply = "";
  const toolsUsed: string[] = [];

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of agentStream) {
          if (
            event.type === "run_item_stream_event" &&
            event.name === "tool_called"
          ) {
            const toolName = getToolName(event.item);
            if (toolName && !toolsUsed.includes(toolName)) {
              toolsUsed.push(toolName);
              controller.enqueue(encodeEvent({ type: "tool", name: toolName }));
            }
          }

          if (
            event.type === "raw_model_stream_event" &&
            event.data.type === "output_text_delta"
          ) {
            const delta = event.data.delta;
            assistantReply += delta;
            controller.enqueue(encodeEvent({ type: "text", delta }));
          }
        }

        await agentStream.completed;

        const plan = parsePlanFromText(assistantReply);

        if (!plan) {
          throw new Error("Could not parse a valid trip plan from the agent.");
        }

        await saveTripPlan(tripDetails.id, plan);
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
}
