import { createRoot } from "react-dom/client";
import { DecisionInbox } from "./source/components/decision-inbox-clean";
import { ToolCallCard } from "./source/components/tool-call-card-clean";
import { ThinkingLoader } from "./source/components/thinking-loader-clean";
import { NumberTicker } from "./source/motion/number-ticker";
import { TextReveal } from "./source/motion/text-reveal";

type Kind = "decision" | "tool" | "thinking" | "number" | "text";
const root = createRoot(document.getElementById("case")!);
let kind: Kind = "decision";
let props: any = {};
let generation = 0;
const events: any[] = [];
let decisionRequest: {resolve: (value: unknown) => void} | null = null;
function onDecide(decision: any, answer: string) {
  events.push({type: "decide", id: decision.id, answer, at: performance.now()});
  if (props.pending) {
    return new Promise(resolve => { decisionRequest = {resolve}; });
  }
}
function onRetry() {
  events.push({type: "retry", at: performance.now()});
  if (props.retryRuns) patch({status: "running", startedAt: Date.now(), result: undefined, error: undefined});
}
function render() {
  const shared = {key: generation, ...props};
  if (kind === "decision") root.render(<DecisionInbox {...shared} onDecide={onDecide} />);
  if (kind === "tool") root.render(<ToolCallCard {...shared} onRetry={onRetry} />);
  if (kind === "thinking") root.render(<ThinkingLoader {...shared} />);
  if (kind === "number") root.render(<NumberTicker {...shared} />);
  if (kind === "text") root.render(<TextReveal {...shared} />);
}
function mount(nextKind: Kind, nextProps: any) {
  kind = nextKind; props = nextProps; generation++; events.length = 0; decisionRequest = null; render();
}
function patch(next: any) { props = {...props, ...next}; render(); }
(window as any).probe = {mount, patch, events, resolveDecision: () => decisionRequest?.resolve(true)};
