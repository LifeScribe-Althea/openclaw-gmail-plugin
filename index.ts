/**
 * OpenClaw Gmail Plugin - Multi-Agent Support
 *
 * Provides Gmail integration for all agents via OpenClaw plugin system.
 * Creates tools for each configured agent with their own credentials.
 */

import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { GmailClient } from "./src/gmail-client.js";
import { createGmailTools } from "./src/tools.js";

// Multi-agent configuration
interface MultiAgentGmailConfig {
  agents: {
    [agentId: string]: {
      credentialsPath: string;
      tokenPath: string;
    };
  };
}

const plugin = {
  id: "gmail",
  name: "Gmail Integration",
  description: "Gmail tools for sending and reading emails per agent",
  configSchema: {
    type: "object",
    properties: {
      agents: {
        type: "object",
        additionalProperties: {
          type: "object",
          properties: {
            credentialsPath: { type: "string" },
            tokenPath: { type: "string" }
          },
          required: ["credentialsPath", "tokenPath"]
        }
      }
    },
    required: ["agents"]
  },

  register(api: OpenClawPluginApi) {
    console.error("========================================");
    console.error("[Gmail Plugin] REGISTER CALLED");
    console.error("[Gmail Plugin] Raw api.pluginConfig:", JSON.stringify(api.pluginConfig, null, 2));

    const config = api.pluginConfig as unknown as MultiAgentGmailConfig;

    if (!config || !config.agents) {
      console.error("[Gmail Plugin] ERROR: No agents configured");
      console.error("[Gmail Plugin] config is:", config);
      return;
    }

    console.error("[Gmail Plugin] Config has agents:", Object.keys(config.agents));

    // Register tools for each agent
    Object.entries(config.agents).forEach(([agentId, agentConfig]) => {
      console.error(`[Gmail Plugin] ==== Processing agent: ${agentId} ====`);
      console.error(`[Gmail Plugin] Agent config RAW:`, JSON.stringify(agentConfig, null, 2));
      console.error(`[Gmail Plugin] credentialsPath: "${agentConfig.credentialsPath}"`);
      console.error(`[Gmail Plugin] tokenPath: "${agentConfig.tokenPath}"`);
      console.error(`[Gmail Plugin] HOME environment variable: "${process.env.HOME}"`);

      // Create Gmail client for this agent
      const gmailClient = new GmailClient({
        agentId,
        credentialsPath: agentConfig.credentialsPath,
        tokenPath: agentConfig.tokenPath,
      });

      console.error(`[Gmail Plugin] Created GmailClient for ${agentId}`);

      // Create tools for this agent
      const tools = createGmailTools(gmailClient);

      console.error(`[Gmail Plugin] Created ${tools.length} tools for ${agentId}`);

      // Register each tool
      tools.forEach((tool) => {
        console.error(`[Gmail Plugin] Registering tool: ${tool.name}`);
        api.registerTool(tool, { optional: false });
      });

      console.error(`[Gmail Plugin] ✅ Registered ${tools.length} tools for agent: ${agentId}`);
    });

    console.error("[Gmail Plugin] Registration complete");
    console.error("========================================");
  },
};

export default plugin;
