"use client";

import { useState } from "react";
import { CheckCircle2, Cpu, Play, ShieldAlert, Terminal } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, Textarea } from "@/components/ui/input";
import { INTEGRATION_ADAPTERS, MCP_TOOLS } from "@/lib/services/mcp-engine";
import { formatRelativeTime } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";

export default function IntegrationsPage() {
  const mcpLogs = useCampusStore((s) => s.mcpLogs);
  const executeMcpTool = useCampusStore((s) => s.executeMcpTool);

  const [selectedTool, setSelectedTool] = useState(MCP_TOOLS[0]!.name);
  const [payloadText, setPayloadText] = useState(
    JSON.stringify(MCP_TOOLS[0]!.defaultParams, null, 2)
  );

  const currentDef = MCP_TOOLS.find((t) => t.name === selectedTool) ?? MCP_TOOLS[0]!;

  const handleSelectTool = (name: string) => {
    setSelectedTool(name);
    const def = MCP_TOOLS.find((t) => t.name === name);
    if (def) {
      setPayloadText(JSON.stringify(def.defaultParams, null, 2));
    }
  };

  const handleRunTool = () => {
    let parsed: Record<string, unknown> | undefined;
    try {
      parsed = JSON.parse(payloadText);
    } catch {
      toast.error("Invalid JSON request payload");
      return;
    }
    const log = executeMcpTool(selectedTool, parsed);
    toast.success(`Executed ${log.toolName} (${log.latencyMs}ms · SIMULATED)`);
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="warning">DEMO MODE — SIMULATED MCP TOOL CALLS</Badge>
          <Badge variant="neutral">Server-Side Adapter Architecture</Badge>
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
          Integration &amp; MCP Demonstration Console
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-ink-muted">
          Inspect how Swiggy Campus isolates external Swiggy commerce, payment, maps, speech, and
          campus policy adapters behind server-side boundaries. No live Swiggy MCP credentials are
          present or claimed here.
        </p>
      </div>

      {/* Policy Honesty Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-status-warning-border bg-status-warning-bg p-4 text-xs text-status-warning">
        <ShieldAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <div>
          <p className="font-bold">Integration Honesty &amp; Security Boundary</p>
          <p className="mt-0.5">
            All adapters below currently execute against local simulated demo state. In production,
            private MCP tokens, payment keys, and Swiggy partner endpoints live strictly inside the
            FastAPI backend — never in browser code.
          </p>
        </div>
      </div>

      {/* 10 Integration Cards */}
      <section aria-labelledby="adapters-heading" className="space-y-4">
        <h2 id="adapters-heading" className="font-display text-2xl font-bold text-ink-primary">
          Ecosystem Integration Adapters
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {INTEGRATION_ADAPTERS.map((ad) => (
            <Card key={ad.id} className="flex flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-ink-muted uppercase">
                    {ad.category}
                  </span>
                  <Badge variant="warning" className="px-2 py-0.5 text-[10px]">
                    {ad.mode}
                  </Badge>
                </div>
                <h3 className="mt-2 font-display text-sm font-bold text-ink-primary">{ad.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">{ad.summary}</p>
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-ink-secondary">
                <Cpu aria-hidden="true" className="size-3.5 text-brand-primary" />
                Local Mock Adapter
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Interactive Simulated Tool-Call Runner */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2 text-brand-primary">
              <Terminal aria-hidden="true" className="size-5" />
              <CardTitle>Simulated Tool-Call Runner</CardTitle>
            </div>
            <CardDescription>
              Select any of the 10 MCP-style tools and execute against live demo store state.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label
                htmlFor="mcp-tool-select"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                Tool Name
              </label>
              <Select
                id="mcp-tool-select"
                value={selectedTool}
                onChange={(e) => handleSelectTool(e.target.value)}
              >
                {MCP_TOOLS.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name} — {t.service}
                  </option>
                ))}
              </Select>
              <p className="mt-1.5 text-xs text-ink-muted">{currentDef.description}</p>
            </div>

            <div>
              <label
                htmlFor="mcp-payload"
                className="mb-1 block text-xs font-semibold text-ink-secondary"
              >
                Request Payload (JSON)
              </label>
              <Textarea
                id="mcp-payload"
                value={payloadText}
                onChange={(e) => setPayloadText(e.target.value)}
                className="min-h-32 font-mono text-xs"
              />
            </div>

            <Button className="w-full" size="lg" onClick={handleRunTool}>
              <Play aria-hidden="true" className="size-4" />
              Execute Simulated Tool Call
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Execution Trace Log ({mcpLogs.length})</CardTitle>
            <CardDescription>
              Shows request/response payloads, simulated latency, and service identity.
            </CardDescription>
          </CardHeader>
          <CardContent className="max-h-[480px] space-y-4 overflow-y-auto">
            {mcpLogs.length > 0 ? (
              mcpLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-2xl border border-border-subtle bg-surface-subtle/50 p-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 aria-hidden="true" className="size-4 text-status-success" />
                      <span className="font-mono font-bold text-brand-primary">{log.toolName}</span>
                      <Badge variant="neutral">{log.service}</Badge>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
                      <span>{log.latencyMs}ms</span>
                      <span>·</span>
                      <span>{formatRelativeTime(log.timestamp)}</span>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <p className="mb-1 font-semibold text-ink-secondary">Request</p>
                      <pre className="overflow-x-auto rounded-xl bg-surface-card p-2.5 font-mono text-[11px]">
                        {JSON.stringify(log.requestPayload, null, 2)}
                      </pre>
                    </div>
                    <div>
                      <p className="mb-1 font-semibold text-ink-secondary">Response (SIMULATED)</p>
                      <pre className="max-h-40 overflow-auto rounded-xl bg-surface-card p-2.5 font-mono text-[11px]">
                        {JSON.stringify(log.responsePayload, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-border-strong p-8 text-center text-sm text-ink-muted">
                No tool calls executed yet. Pick a tool on the left and click{" "}
                <strong>Execute Simulated Tool Call</strong>.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
