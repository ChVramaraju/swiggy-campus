/**
 * Explicit provenance markers required by docs/DEMO_AND_INTEGRATION_TRUTH.md.
 * Never present seeded fixtures or mock responses as live provider data.
 */
export type ProvenanceLabel = "DEMO DATA" | "SIMULATED TOOL CALL" | "LIVE / CONNECTED";

export interface DemoMetadata {
  provenance: ProvenanceLabel;
  note: string;
}

export const DEMO_PROVENANCE: DemoMetadata = {
  provenance: "DEMO DATA",
  note: "Seeded synthetic campus environment. Backend API and authorised adapters are not connected yet.",
};
