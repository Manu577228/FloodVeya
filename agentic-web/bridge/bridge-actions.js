import { definitions } from "../site-actions.js";
// Only the exact payloads already displayed by the public evidence buttons
// may be called by any origin. New actions and writes fail closed.
const publicReads = new Set(["get_exercise_graph", "get_dispatch_evidence"]);
export function registerActions(registry) {
  for (const action of definitions()) {
    const isPublicRead = action.effect === "read" && publicReads.has(action.name);
    registry.register({
      ...action,
      availability: "bridge",
      callerOrigins: isPublicRead ? ["*"] : [new URL(import.meta.url).origin]
    });
  }
}
