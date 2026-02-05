/**
 * Gmail Tool Definitions for OpenClaw
 * Provides Gmail API tools for reading and sending emails
 */

import { Type, type Static } from "@sinclair/typebox";
import type { AgentTool, AgentToolResult } from "@mariozechner/pi-agent-core";
import type { TextContent } from "@mariozechner/pi-ai";
import type { GmailClient } from "./gmail-client.js";

export function createGmailTools(gmailClient: GmailClient): AgentTool<any, unknown>[] {
  // Tool 1: Send Email
  const gmailSendMessageParams = Type.Object({
    to: Type.String({ description: "Recipient email address" }),
    subject: Type.String({ description: "Email subject line" }),
    body: Type.String({ description: "Email body content (plain text or HTML)" }),
    from: Type.Optional(
      Type.String({
        description: "Sender display name (defaults to agent name)",
      })
    ),
  });

  const gmailSendMessage: AgentTool<typeof gmailSendMessageParams, any> = {
    name: "gmail_send_message",
    label: "Gmail Send Message",
    description:
      "Send an email via Gmail from the agent's email address. Use when you need to send emails to users or external contacts.",
    parameters: gmailSendMessageParams,
    async execute(_toolCallId: string, params: Static<typeof gmailSendMessageParams>): Promise<AgentToolResult<any>> {
      console.error(`\n╔════════════════════════════════════════════════════════════╗`);
      console.error(`║           GMAIL_SEND_MESSAGE EXECUTE CALLED                ║`);
      console.error(`╚════════════════════════════════════════════════════════════╝`);
      console.error(`[gmail_send_message] Tool call ID: ${_toolCallId}`);
      console.error(`[gmail_send_message] Params:`, JSON.stringify(params, null, 2));
      console.error(`[gmail_send_message] gmailClient:`, gmailClient ? 'EXISTS' : 'NULL');

      const { to, subject, body, from } = params;

      try {
        console.error(`[gmail_send_message] Calling gmailClient.sendMessage()...`);
        const result = await gmailClient.sendMessage({ to, subject, body, from });
        console.error(`[gmail_send_message] sendMessage() returned:`, result);

        if (result.success) {
          console.error(`[gmail_send_message] ✅ Email sent successfully`);
          return {
            content: [
              {
                type: "text" as const,
                text: `✅ ${result.message}`,
              },
            ],
            details: {
              messageId: result.id,
              to,
              subject,
            },
          };
        } else {
          console.error(`[gmail_send_message] ❌ Email send failed: ${result.message}`);
          return {
            content: [
              {
                type: "text" as const,
                text: `❌ ${result.message}`,
              },
            ],
            details: { error: result.message },
          };
        }
      } catch (error: any) {
        console.error(`[gmail_send_message] ❌ Exception caught:`, error);
        return {
          content: [
            {
              type: "text" as const,
              text: `❌ Failed to send email: ${error.message}`,
            },
          ],
          details: { error: error.message },
        };
      }
    },
  };

  // Tool 2: Search Messages
  const gmailSearchParams = Type.Object({
    query: Type.String({
      description: "Gmail search query using standard Gmail operators",
    }),
    maxResults: Type.Optional(
      Type.Number({
        description: "Maximum number of results to return (default: 10)",
        default: 10,
      })
    ),
  });

  const gmailSearch: AgentTool<typeof gmailSearchParams, any> = {
    name: "gmail_search",
    label: "Gmail Search",
    description:
      'Search emails using Gmail query syntax (e.g., "from:user@example.com subject:hello is:unread"). Returns matching messages with basic metadata.',
    parameters: gmailSearchParams,
    async execute(_toolCallId: string, params: Static<typeof gmailSearchParams>): Promise<AgentToolResult<any>> {
      const { query, maxResults = 10 } = params;

      try {
        const messages = await gmailClient.searchMessages({ query, maxResults });

        if (messages.length === 0) {
          return {
            content: [
              {
                type: "text" as const,
                text: `🔍 No messages found matching: "${query}"`,
              },
            ],
            details: { count: 0, query },
          };
        }

        const text =
          `🔍 Found ${messages.length} message(s) matching "${query}":\n\n` +
          messages
            .map((m, i) => {
              return `${i + 1}. From: ${m.from}\n   Subject: ${m.subject}\n   Date: ${m.date}\n   Snippet: ${m.snippet}\n   ID: ${m.id}`;
            })
            .join("\n\n");

        return {
          content: [{ type: "text" as const, text }],
          details: { count: messages.length, messages, query },
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text" as const,
              text: `❌ Search failed: ${error.message}`,
            },
          ],
          details: { error: error.message },
        };
      }
    },
  };

  // Tool 3: List Recent Messages
  const gmailListMessagesParams = Type.Object({
    maxResults: Type.Optional(
      Type.Number({
        description: "Maximum number of emails to return (default: 10)",
        default: 10,
      })
    ),
    labelIds: Type.Optional(
      Type.Array(Type.String(), {
        description: 'Label IDs to filter by (e.g., ["INBOX", "UNREAD"])',
        default: ["INBOX"],
      })
    ),
  });

  const gmailListMessages: AgentTool<typeof gmailListMessagesParams, any> = {
    name: "gmail_list_messages",
    label: "Gmail List Messages",
    description:
      "List recent emails from Gmail inbox. Returns most recent messages with basic metadata (from, subject, date, snippet).",
    parameters: gmailListMessagesParams,
    async execute(_toolCallId: string, params: Static<typeof gmailListMessagesParams>): Promise<AgentToolResult<any>> {
      const { maxResults = 10, labelIds = ["INBOX"] } = params;

      try {
        const messages = await gmailClient.listMessages({ maxResults, labelIds });

        if (messages.length === 0) {
          return {
            content: [
              {
                type: "text" as const,
                text: "📭 No messages found in inbox.",
              },
            ],
            details: { count: 0 },
          };
        }

        const text =
          `📬 Found ${messages.length} message(s):\n\n` +
          messages
            .map((m, i) => {
              return `${i + 1}. From: ${m.from}\n   Subject: ${m.subject}\n   Date: ${m.date}\n   Snippet: ${m.snippet}\n   ID: ${m.id}`;
            })
            .join("\n\n");

        return {
          content: [{ type: "text" as const, text }],
          details: { count: messages.length, messages },
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text" as const,
              text: `❌ Failed to list messages: ${error.message}`,
            },
          ],
          details: { error: error.message },
        };
      }
    },
  };

  // Tool 4: Get Message Details
  const gmailGetMessageParams = Type.Object({
    messageId: Type.String({
      description: "The ID of the message to retrieve",
    }),
  });

  const gmailGetMessage: AgentTool<typeof gmailGetMessageParams, any> = {
    name: "gmail_get_message",
    label: "Gmail Get Message",
    description:
      "Get full details of a specific email by message ID. Returns complete message including full body content.",
    parameters: gmailGetMessageParams,
    async execute(_toolCallId: string, params: Static<typeof gmailGetMessageParams>): Promise<AgentToolResult<any>> {
      const { messageId } = params;

      try {
        const message = await gmailClient.getMessage(messageId);

        const text =
          `📧 Message Details:\n\n` +
          `From: ${message.from}\n` +
          `To: ${message.to}\n` +
          `Subject: ${message.subject}\n` +
          `Date: ${message.date}\n` +
          `Labels: ${message.labelIds?.join(", ") || "None"}\n\n` +
          `Body:\n${message.body}`;

        return {
          content: [{ type: "text" as const, text }],
          details: { message },
        };
      } catch (error: any) {
        return {
          content: [
            {
              type: "text" as const,
              text: `❌ Failed to get message: ${error.message}`,
            },
          ],
          details: { error: error.message },
        };
      }
    },
  };

  return [gmailSendMessage, gmailSearch, gmailListMessages, gmailGetMessage];
}
