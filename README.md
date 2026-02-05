# OpenClaw Gmail Plugin

Gmail integration plugin for OpenClaw - provides Gmail tools for all agents to send and read emails.

## Features

- **gmail_send_message**: Send emails via Gmail
- **gmail_search**: Search emails using Gmail query syntax
- **gmail_list_messages**: List recent inbox messages
- **gmail_get_message**: Get full message details by ID

## Installation

The plugin has been installed to OpenClaw extensions via symlink:
```bash
/opt/homebrew/lib/node_modules/openclaw/extensions/gmail -> /Users/althea/openclaw-gmail-plugin
```

## Configuration

The plugin is configured in `~/.openclaw/openclaw.json` under `plugins.entries.gmail`:

```json
{
  "plugins": {
    "entries": {
      "gmail": {
        "enabled": true,
        "config": {
          "agentId": "althea",
          "credentialsPath": "~/.config/gmail/credentials.json",
          "tokenPath": "~/.config/gmail/althea-token.json"
        }
      }
    }
  }
}
```

## OAuth Setup

### Prerequisites

1. Gmail OAuth credentials file at `~/.config/gmail/credentials.json` ✅ (already exists)
2. Gmail OAuth token file at `~/.config/gmail/althea-token.json` ❌ (needs to be generated)

### Generating OAuth Tokens

**Important:** OAuth tokens need to be generated for each agent to enable Gmail functionality.

#### Option 1: Using the Token Generator Script

A helper script has been created at `/Users/althea/generate-oauth-token.js`:

```bash
# Generate token for Althea
node /Users/althea/generate-oauth-token.js althea

# Generate tokens for other agents
node /Users/althea/generate-oauth-token.js sage
node /Users/althea/generate-oauth-token.js tally
node /Users/althea/generate-oauth-token.js echo
```

This will:
1. Open your browser for OAuth authorization
2. Start a local server on port 3000 to capture the callback
3. Save the token to `~/.config/gmail/{agent}-token.json`

#### Option 2: Manual OAuth Flow

If the script doesn't work, you can manually run the OAuth flow:

```bash
# Install dependencies in the MCP directory
cd "/Users/althea/Althea & Agents/Althea/mcp"
npm install

# Set environment variables for agent-specific paths
export GMAIL_CREDENTIALS_PATH=~/.config/gmail/credentials.json
export GMAIL_TOKEN_PATH=~/.config/gmail/althea-token.json

# Run the MCP server (it will trigger OAuth flow if no token exists)
node index.js
```

Follow the browser prompts to authorize the application. The token will be saved to the specified path.

Repeat for each agent (sage, tally, echo) with their respective token paths.

### Required OAuth Scopes

The plugin requires the following Gmail API scopes:
- `https://www.googleapis.com/auth/gmail.readonly` - Read emails
- `https://www.googleapis.com/auth/gmail.send` - Send emails
- `https://www.googleapis.com/auth/gmail.compose` - Compose emails
- `https://www.googleapis.com/auth/gmail.modify` - Modify emails (for advanced features)

## Per-Agent Configuration

To enable Gmail for multiple agents, add separate plugin entries or modify the plugin to support per-agent configs:

### Future Enhancement: Multi-Agent Support

Currently the plugin is configured for a single agent. To support multiple agents:

1. **Option A: Dynamic Agent Detection** (Recommended)
   - Modify the plugin to detect the current agent from the session context
   - Use agent-specific token paths based on the detected agent ID

2. **Option B: Multiple Plugin Instances**
   - Create separate plugin configurations in openclaw.json
   - Each with different agent-specific paths

Example multi-agent config (future):
```json
{
  "gmail": {
    "enabled": true,
    "config": {
      "perAgent": {
        "althea": {
          "credentialsPath": "~/.config/gmail/credentials.json",
          "tokenPath": "~/.config/gmail/althea-token.json"
        },
        "sage": {
          "credentialsPath": "~/.config/gmail/sage-credentials.json",
          "tokenPath": "~/.config/gmail/sage-token.json"
        },
        "tally": {
          "credentialsPath": "~/.config/gmail/tally-credentials.json",
          "tokenPath": "~/.config/gmail/tally-token.json"
        },
        "echo": {
          "credentialsPath": "~/.config/gmail/echo-credentials.json",
          "tokenPath": "~/.config/gmail/echo-token.json"
        }
      }
    }
  }
}
```

## Verification

After generating OAuth tokens and configuring the plugin:

1. Restart OpenClaw gateway:
```bash
pkill openclaw
openclaw gateway start
```

2. Check logs for plugin loading:
```bash
tail -f ~/.openclaw/logs/gateway.log | grep -i gmail
```

Look for: `[Gmail Plugin] Registered 4 tools for agent: althea`

3. Test Gmail tools in a session:
```bash
# List available tools (should show gmail_* tools)
curl http://localhost:18789/api/tools \
  -H "Authorization: Bearer 2eaee38fe0dd571bb47767aa6d2717082b4c742e21897a27"
```

4. Send a test email through the OpenClaw UI or API

## Troubleshooting

### "No valid token found" Error

**Symptom:** Plugin loads but tools fail with authentication error

**Solution:** Generate OAuth token using one of the methods above

### "Token expired" Warning

**Symptom:** Tools worked before but now fail with expired token

**Solution:** The plugin will attempt to automatically refresh the token. If that fails, delete the token file and regenerate:
```bash
rm ~/.openclaw/gmail/althea-token.json
node /Users/althea/generate-oauth-token.js althea
```

### Plugin Not Loading

**Symptom:** Gmail tools not appearing in agent sessions

**Checklist:**
1. Verify symlink exists: `ls -la /opt/homebrew/lib/node_modules/openclaw/extensions/gmail`
2. Check openclaw.json has gmail plugin enabled
3. Restart OpenClaw gateway
4. Check gateway logs for errors

### Permission Errors

**Symptom:** "Insufficient permissions" when using tools

**Solution:** The OAuth scopes may be incomplete. Delete the token and regenerate with all required scopes.

## Development

### Building the Plugin

```bash
cd /Users/althea/openclaw-gmail-plugin
npm install
npm run build
```

### Modifying Tools

Edit `src/tools.ts` to add or modify Gmail tools. After changes:
1. Run `npm run build`
2. Restart OpenClaw gateway
3. Test changes

### File Structure

```
openclaw-gmail-plugin/
├── index.ts                 # Plugin entry point
├── src/
│   ├── gmail-client.ts      # Gmail API wrapper
│   ├── tools.ts             # Tool definitions
│   └── config.ts            # Config schema
├── dist/                    # Compiled JavaScript
├── package.json
├── tsconfig.json
└── openclaw.plugin.json
```

## Credits

Built for the LifeScribe AI agent ecosystem.

Author: Althea AI
Version: 1.0.0
