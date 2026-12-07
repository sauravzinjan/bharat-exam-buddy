import { createFileRoute } from "@tanstack/react-router";
import { mockBatchInputSchema } from "@/lib/mock-paper";

export const Route = createFileRoute("/api/mock-paper")({
  server: { handlers: {
    POST: async ({ request }) => {
      if (request.headers.get("Origin") !== new URL(request.url).origin) return new Response("Forbidden", { status: 403 });
      const { authenticateMockRequest, generateMockBatch, persistMockBatch, logMockFailure } = await import("@/lib/mock-paper.server");
      if (!await authenticateMockRequest(request)) return new Response("Unauthorized", { status: 401 });
      const parsed = mockBatchInputSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return new Response("Invalid mock request", { status: 400 });
      const requestId = crypto.randomUUID();
      const encoder = new TextEncoder();
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          let connected = true;
          const send = (event: unknown) => {
            if (!connected) return;
            try { controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`)); }
            catch { connected = false; }
          };
          // Keep the HTTP stream live during reasoning; never time out or retry inference.
          const heartbeat = setInterval(() => send({ type: "progress" }), 5000);
          send({ type: "progress" });
          void (async () => {
            try {
              const questions = await generateMockBatch(parsed.data, () => send({ type: "progress" }));
              let persisted = false;
              try { persisted = await persistMockBatch(parsed.data, questions); }
              catch (error) { logMockFailure(error, requestId); }
              send({ type: "ready", questions, persisted });
            } catch (error) {
              send({ type: "failed", category: logMockFailure(error, requestId), requestId });
            } finally {
              clearInterval(heartbeat);
              if (connected) {
                try { controller.close(); } catch { /* Client left; generation was still drained. */ }
              }
            }
          })();
        },
        // Leaving the page does not replay or abort an already billed model call.
      });
      return new Response(body, { headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Accel-Buffering": "no",
        "X-Mock-Request-Id": requestId,
      } });
    },
  } },
});