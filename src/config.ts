/**
 * Gmail Plugin Configuration Schema
 * Defines configuration validation and types
 */

import { Type } from "@sinclair/typebox";

export const gmailConfigSchema = Type.Object({
  agentId: Type.String({
    description: "Agent identifier (e.g., 'sage', 'tally', 'echo', 'althea')",
  }),
  credentialsPath: Type.String({
    description: "Path to Gmail OAuth credentials JSON file (supports ~ for home directory)",
  }),
  tokenPath: Type.String({
    description: "Path to Gmail OAuth token JSON file (supports ~ for home directory)",
  }),
});

export type GmailConfig = {
  agentId: string;
  credentialsPath: string;
  tokenPath: string;
};
