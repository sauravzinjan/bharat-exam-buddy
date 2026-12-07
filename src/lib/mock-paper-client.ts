import { supabase } from "@/integrations/supabase/client";
import { mockStreamEventSchema, type BatchResult, type MockBatchInput } from "@/lib/mock-paper";

export async function requestMockBatch(input: MockBatchInput): Promise<BatchResult> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Sign in required");
  const response = await fetch("/api/mock-paper", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session.access_token}` },
    body: JSON.stringify(input),
  });
  if (!response.ok || !response.body) throw new Error("Mock request unavailable");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let result: BatchResult | undefined;
  let failed = false;
  try {
    while (true) {
      const chunk = await reader.read();
      buffer += decoder.decode(chunk.value, { stream: !chunk.done });
      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";
      for (const frame of frames) {
        const raw = frame.split("\n").find((line) => line.startsWith("data: "))?.slice(6);
        if (!raw) continue;
        const event = mockStreamEventSchema.parse(JSON.parse(raw));
        if (event.type === "ready") result = { questions: event.questions, persisted: event.persisted };
        if (event.type === "failed") failed = true;
      }
      if (chunk.done) break;
    }
  } finally { reader.releaseLock(); }
  if (failed || !result) throw new Error("AI unavailable; use saved question bank");
  return result;
}