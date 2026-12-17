export type PlanStreamEvent =
  | { type: "tool"; name: string }
  | { type: "text"; delta: string };

type ReadPlanStreamOptions = {
  onTool: (name: string) => void;
  onText: (fullText: string) => void;
};

function parseEvent(line: string): PlanStreamEvent | null {
  try {
    return JSON.parse(line) as PlanStreamEvent;
  } catch {
    return null;
  }
}

export async function readPlanStream(
  response: Response,
  callbacks: ReadPlanStreamOptions,
) {
  if (!response.body) {
    throw new Error("No response stream");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.trim()) continue;

      const event = parseEvent(line);
      if (!event) continue;

      if (event.type === "tool") {
        callbacks.onTool(event.name);
      }

      if (event.type === "text") {
        fullText += event.delta;
        callbacks.onText(fullText);
      }
    }
  }

  if (buffer.trim()) {
    const event = parseEvent(buffer);
    if (event?.type === "tool") {
      callbacks.onTool(event.name);
    }
    if (event?.type === "text") {
      fullText += event.delta;
      callbacks.onText(fullText);
    }
  }

  return fullText;
}
