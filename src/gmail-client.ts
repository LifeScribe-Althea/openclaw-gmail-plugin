/**
 * Gmail Client Wrapper
 * Handles Gmail API operations with OAuth2 authentication
 */

import { google } from 'googleapis';
import { promises as fs } from 'fs';
import { OAuth2Client } from 'google-auth-library';

export interface GmailClientConfig {
  agentId: string;
  credentialsPath: string;
  tokenPath: string;
}

export interface MessageDetails {
  id: string;
  threadId: string;
  from?: string;
  subject?: string;
  date?: string;
  snippet?: string;
}

export interface SendMessageParams {
  to: string;
  subject: string;
  body: string;
  from?: string;
}

export interface SearchMessagesParams {
  query: string;
  maxResults?: number;
}

export interface ListMessagesParams {
  maxResults?: number;
  labelIds?: string[];
}

export class GmailClient {
  private oauth2Client: OAuth2Client | null = null;
  private gmail: any = null;
  private config: GmailClientConfig;

  constructor(config: GmailClientConfig) {
    console.error(`\n╔════════════════════════════════════════╗`);
    console.error(`║ GmailClient Constructor Called         ║`);
    console.error(`╚════════════════════════════════════════╝`);
    console.error(`[GmailClient] agentId: "${config.agentId}"`);
    console.error(`[GmailClient] credentialsPath: "${config.credentialsPath}"`);
    console.error(`[GmailClient] tokenPath: "${config.tokenPath}"`);
    console.error(`[GmailClient] Storing config...`);

    this.config = config;

    console.error(`[GmailClient] Config stored. this.config.agentId: "${this.config.agentId}"`);
    console.error(`[GmailClient] Config stored. this.config.credentialsPath: "${this.config.credentialsPath}"`);
    console.error(`[GmailClient] Config stored. this.config.tokenPath: "${this.config.tokenPath}"`);
    console.error(`[GmailClient] Constructor complete\n`);
  }

  /**
   * Initialize Gmail client with OAuth2 authentication
   */
  async initialize(): Promise<void> {
    console.error(`\n╔════════════════════════════════════════╗`);
    console.error(`║ INITIALIZE CALLED                      ║`);
    console.error(`╚════════════════════════════════════════╝`);
    console.error(`[${this.config.agentId}] Agent ID: "${this.config.agentId}"`);
    console.error(`[${this.config.agentId}] this.config.credentialsPath: "${this.config.credentialsPath}"`);
    console.error(`[${this.config.agentId}] this.config.tokenPath: "${this.config.tokenPath}"`);
    console.error(`[${this.config.agentId}] this.gmail status: ${this.gmail ? 'ALREADY INITIALIZED' : 'null'}`);

    if (this.gmail) {
      console.error(`[${this.config.agentId}] ⏭️  Skipping - already initialized`);
      return;
    }

    console.error(`[${this.config.agentId}] 📞 Calling authorize()...`);
    console.error(`[${this.config.agentId}] Stack trace:`, new Error().stack);

    const auth = await this.authorize();

    console.error(`[${this.config.agentId}] 📥 authorize() returned:`, auth ? 'OAuth2Client' : 'NULL');

    if (!auth) {
      console.error(`[${this.config.agentId}] ❌ Authorization failed - throwing error`);
      throw new Error('Gmail authentication failed. Please check credentials and token files.');
    }

    console.error(`[${this.config.agentId}] ✅ Authorization successful, creating Gmail client`);
    this.gmail = google.gmail({ version: 'v1', auth });
    console.error(`[${this.config.agentId}] ✅ Gmail client created\n`);
  }

  /**
   * Authorize with Google OAuth 2.0
   */
  private async authorize(): Promise<OAuth2Client | null> {
    console.error(`\n╔════════════════════════════════════════════════════════════╗`);
    console.error(`║                 AUTHORIZE CALLED                           ║`);
    console.error(`╚════════════════════════════════════════════════════════════╝`);
    console.error(`[${this.config.agentId}] Line 1: Function entry`);
    console.error(`[${this.config.agentId}] Line 2: this.config object:`, JSON.stringify(this.config, null, 2));

    try {
      console.error(`[${this.config.agentId}] Line 3: Entered try block`);

      // STEP 1: Check HOME environment variable
      console.error(`[${this.config.agentId}] Line 4: Reading process.env.HOME...`);
      const homeEnv = process.env.HOME;
      console.error(`[${this.config.agentId}] Line 5: process.env.HOME = "${homeEnv}" (type: ${typeof homeEnv})`);
      console.error(`[${this.config.agentId}] Line 6: homeEnv is ${homeEnv ? 'truthy' : 'falsy'}`);

      // STEP 2: Determine homeDir
      console.error(`[${this.config.agentId}] Line 7: Determining homeDir...`);
      const homeDir = process.env.HOME || '/Users/althea';
      console.error(`[${this.config.agentId}] Line 8: homeDir = "${homeDir}"`);

      // STEP 3: Show raw config paths BEFORE any processing
      console.error(`[${this.config.agentId}] Line 9: Raw paths from config (BEFORE expansion):`);
      console.error(`[${this.config.agentId}] Line 10:   this.config.credentialsPath = "${this.config.credentialsPath}"`);
      console.error(`[${this.config.agentId}] Line 11:   this.config.tokenPath = "${this.config.tokenPath}"`);
      console.error(`[${this.config.agentId}] Line 12:   credentialsPath length = ${this.config.credentialsPath.length}`);
      console.error(`[${this.config.agentId}] Line 13:   tokenPath length = ${this.config.tokenPath.length}`);
      console.error(`[${this.config.agentId}] Line 14:   credentialsPath[0] = "${this.config.credentialsPath[0]}" (char code: ${this.config.credentialsPath.charCodeAt(0)})`);
      console.error(`[${this.config.agentId}] Line 15:   tokenPath[0] = "${this.config.tokenPath[0]}" (char code: ${this.config.tokenPath.charCodeAt(0)})`);
      console.error(`[${this.config.agentId}] Line 16:   Does credentialsPath start with ~? ${this.config.credentialsPath.startsWith('~')}`);
      console.error(`[${this.config.agentId}] Line 17:   Does tokenPath start with ~? ${this.config.tokenPath.startsWith('~')}`);

      // STEP 4: Test the regex pattern
      console.error(`[${this.config.agentId}] Line 18: Testing regex /^~/ on paths...`);
      const credRegexTest = /^~/.test(this.config.credentialsPath);
      const tokenRegexTest = /^~/.test(this.config.tokenPath);
      console.error(`[${this.config.agentId}] Line 19:   /^~/.test(credentialsPath) = ${credRegexTest}`);
      console.error(`[${this.config.agentId}] Line 20:   /^~/.test(tokenPath) = ${tokenRegexTest}`);

      // STEP 5: Perform path expansion
      console.error(`[${this.config.agentId}] Line 21: Performing path expansion...`);
      console.error(`[${this.config.agentId}] Line 22:   Replacing /^~/ with "${homeDir}"`);

      const credentialsPath = this.config.credentialsPath.replace(/^~/, homeDir);
      console.error(`[${this.config.agentId}] Line 23:   credentialsPath AFTER replace = "${credentialsPath}"`);

      const tokenPath = this.config.tokenPath.replace(/^~/, homeDir);
      console.error(`[${this.config.agentId}] Line 24:   tokenPath AFTER replace = "${tokenPath}"`);

      // STEP 6: Verify expansion results
      console.error(`[${this.config.agentId}] Line 25: Expansion complete. Final paths:`);
      console.error(`[${this.config.agentId}] Line 26:   credentialsPath = "${credentialsPath}"`);
      console.error(`[${this.config.agentId}] Line 27:   tokenPath = "${tokenPath}"`);
      console.error(`[${this.config.agentId}] Line 28:   credentialsPath changed? ${credentialsPath !== this.config.credentialsPath}`);
      console.error(`[${this.config.agentId}] Line 29:   tokenPath changed? ${tokenPath !== this.config.tokenPath}`);

      // STEP 7: Check if paths look valid
      console.error(`[${this.config.agentId}] Line 30: Path validation:`);
      console.error(`[${this.config.agentId}] Line 31:   credentialsPath contains "/Users/althea/Users/althea"? ${credentialsPath.includes('/Users/althea/Users/althea')}`);
      console.error(`[${this.config.agentId}] Line 32:   tokenPath contains "/Users/althea/Users/althea"? ${tokenPath.includes('/Users/althea/Users/althea')}`);

      // STEP 8: Attempt to load credentials
      console.error(`[${this.config.agentId}] Line 33: Loading credentials file...`);
      console.error(`[${this.config.agentId}] Line 34:   Reading from: "${credentialsPath}"`);

      let credentialsContent;
      try {
        credentialsContent = await fs.readFile(credentialsPath, 'utf8');
        console.error(`[${this.config.agentId}] Line 35:   ✅ Credentials file read successfully (${credentialsContent.length} bytes)`);
      } catch (credError: any) {
        console.error(`[${this.config.agentId}] Line 36:   ❌ Failed to read credentials file`);
        console.error(`[${this.config.agentId}] Line 37:   Error: ${credError.message}`);
        console.error(`[${this.config.agentId}] Line 38:   Error code: ${credError.code}`);
        throw credError;
      }

      console.error(`[${this.config.agentId}] Line 39: Parsing credentials JSON...`);
      const credentials = JSON.parse(credentialsContent);
      console.error(`[${this.config.agentId}] Line 40:   ✅ Credentials parsed successfully`);
      console.error(`[${this.config.agentId}] Line 41:   Has "installed" key? ${!!credentials.installed}`);
      console.error(`[${this.config.agentId}] Line 42:   Has "web" key? ${!!credentials.web}`);

      const { client_secret, client_id, redirect_uris } = credentials.installed || credentials.web;
      console.error(`[${this.config.agentId}] Line 43:   client_id: ${client_id?.substring(0, 20)}...`);
      console.error(`[${this.config.agentId}] Line 44:   client_secret: ${client_secret ? '[REDACTED]' : 'undefined'}`);
      console.error(`[${this.config.agentId}] Line 45:   redirect_uris: ${redirect_uris}`);

      // STEP 9: Create OAuth2 client
      console.error(`[${this.config.agentId}] Line 46: Creating OAuth2Client...`);
      this.oauth2Client = new google.auth.OAuth2(
        client_id,
        client_secret,
        redirect_uris[0]
      );
      console.error(`[${this.config.agentId}] Line 47:   ✅ OAuth2Client created`);

      // STEP 10: Try to load token
      console.error(`[${this.config.agentId}] Line 48: Attempting to load token...`);
      console.error(`[${this.config.agentId}] Line 49:   Token path: "${tokenPath}"`);

      try {
        console.error(`[${this.config.agentId}] Line 50:   📂 Reading token file...`);
        const tokenContent = await fs.readFile(tokenPath, 'utf8');
        console.error(`[${this.config.agentId}] Line 51:   ✅ Token file read successfully (${tokenContent.length} bytes)`);

        console.error(`[${this.config.agentId}] Line 52:   📋 Parsing token JSON...`);
        const token = JSON.parse(tokenContent);
        console.error(`[${this.config.agentId}] Line 53:   ✅ Token parsed successfully`);
        console.error(`[${this.config.agentId}] Line 54:   Token has access_token? ${!!token.access_token}`);
        console.error(`[${this.config.agentId}] Line 55:   Token has refresh_token? ${!!token.refresh_token}`);
        console.error(`[${this.config.agentId}] Line 56:   Token expiry_date: ${token.expiry_date}`);

        console.error(`[${this.config.agentId}] Line 57:   🔑 Setting credentials on OAuth2Client...`);
        this.oauth2Client.setCredentials(token);
        console.error(`[${this.config.agentId}] Line 58:   ✅ Credentials set`);

        // Check if token is expired
        console.error(`[${this.config.agentId}] Line 59:   ⏰ Checking token expiration...`);
        const now = Date.now();
        console.error(`[${this.config.agentId}] Line 60:   Current time: ${now}`);
        console.error(`[${this.config.agentId}] Line 61:   Token expiry: ${token.expiry_date}`);

        if (token.expiry_date && token.expiry_date < now) {
          console.error(`[${this.config.agentId}] Line 62:   ⚠️  Token expired. Attempting to refresh...`);

          try {
            console.error(`[${this.config.agentId}] Line 63:   🔄 Calling refreshAccessToken()...`);
            const { credentials: newTokens } = await this.oauth2Client.refreshAccessToken();
            console.error(`[${this.config.agentId}] Line 64:   ✅ Token refreshed successfully`);

            console.error(`[${this.config.agentId}] Line 65:   💾 Setting new credentials...`);
            this.oauth2Client.setCredentials(newTokens);
            console.error(`[${this.config.agentId}] Line 66:   ✅ New credentials set`);

            console.error(`[${this.config.agentId}] Line 67:   💾 Writing new token to file: "${tokenPath}"`);
            await fs.writeFile(tokenPath, JSON.stringify(newTokens, null, 2));
            console.error(`[${this.config.agentId}] Line 68:   ✅ Token file updated`);

            console.error(`[${this.config.agentId}] Line 69:   🎉 Returning OAuth2Client (after refresh)`);
            return this.oauth2Client;
          } catch (refreshError: any) {
            console.error(`[${this.config.agentId}] Line 70:   ❌ Token refresh failed`);
            console.error(`[${this.config.agentId}] Line 71:   Error: ${refreshError.message}`);
            console.error(`[${this.config.agentId}] Line 72:   ⚠️  Need to re-authenticate`);
            return null;
          }
        }

        console.error(`[${this.config.agentId}] Line 73:   ✅ Token is valid (not expired)`);
        console.error(`[${this.config.agentId}] Line 74:   🎉 Returning OAuth2Client (existing token)`);
        return this.oauth2Client;

      } catch (err: any) {
        // No token found
        console.error(`[${this.config.agentId}] Line 75:   ❌ FAILED TO LOAD TOKEN FILE`);
        console.error(`[${this.config.agentId}] Line 76:   Attempted path: "${tokenPath}"`);
        console.error(`[${this.config.agentId}] Line 77:   Error: ${err.message}`);
        console.error(`[${this.config.agentId}] Line 78:   Error code: ${err.code}`);
        console.error(`[${this.config.agentId}] Line 79:   Error name: ${err.name}`);
        console.error(`[${this.config.agentId}] Line 80:   Full error:`, err);
        console.error(`[${this.config.agentId}] Line 81:   ⚠️  Please run OAuth flow to generate token.`);
        return null;
      }
    } catch (error: any) {
      console.error(`[${this.config.agentId}] Line 82:   ❌ ERROR IN AUTHORIZE() - OUTER CATCH`);
      console.error(`[${this.config.agentId}] Line 83:   Error message: ${error.message}`);
      console.error(`[${this.config.agentId}] Line 84:   Error stack:`, error.stack);
      return null;
    }
  }

  /**
   * Get agent's email address based on agent ID
   */
  private getAgentEmail(): string {
    // Map agent IDs to their email addresses
    const agentEmails: Record<string, string> = {
      'althea': 'althea@trylifescribe.com',
      'sage': 'sage@trylifescribe.com',
      'tally': 'tally@trylifescribe.com',
      'echo': 'echo@trylifescribe.com',
    };

    return agentEmails[this.config.agentId.toLowerCase()] || `${this.config.agentId}@trylifescribe.com`;
  }

  /**
   * Create base64-encoded email message
   */
  private createEncodedEmail(params: SendMessageParams): string {
    const { to, subject, body, from } = params;
    const agentEmail = this.getAgentEmail();
    const fromName = from || `${this.config.agentId.charAt(0).toUpperCase() + this.config.agentId.slice(1)} (LifeScribe AI)`;

    const email = [
      `From: ${fromName} <${agentEmail}>`,
      `To: ${to}`,
      `Subject: ${subject}`,
      'Content-Type: text/html; charset=utf-8',
      '',
      body
    ].join('\n');

    return Buffer.from(email)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  /**
   * Send an email via Gmail
   */
  async sendMessage(params: SendMessageParams): Promise<{ id: string; success: boolean; message: string }> {
    await this.initialize();

    try {
      const { to, subject } = params;
      console.error(`[${this.config.agentId}] Sending email to: ${to}`);

      const encodedEmail = this.createEncodedEmail(params);

      const res = await this.gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: encodedEmail
        }
      });

      return {
        id: res.data.id,
        success: true,
        message: `Email sent successfully to ${to} (Message ID: ${res.data.id})`
      };
    } catch (error: any) {
      console.error(`[${this.config.agentId}] Error sending message:`, error);
      return {
        id: '',
        success: false,
        message: `Error sending message: ${error.message}`
      };
    }
  }

  /**
   * List recent messages
   */
  async listMessages(params: ListMessagesParams = {}): Promise<MessageDetails[]> {
    await this.initialize();

    try {
      const maxResults = params.maxResults || 10;
      const labelIds = params.labelIds || ['INBOX'];

      console.error(`[${this.config.agentId}] Fetching ${maxResults} messages with labels:`, labelIds);

      const res = await this.gmail.users.messages.list({
        userId: 'me',
        maxResults,
        labelIds
      });

      const messages = res.data.messages || [];

      if (messages.length === 0) {
        return [];
      }

      // Get details for each message (limit to avoid rate limits)
      const detailedMessages = await Promise.all(
        messages.slice(0, Math.min(maxResults, 10)).map(async (msg: any) => {
          const details = await this.gmail.users.messages.get({
            userId: 'me',
            id: msg.id,
            format: 'metadata',
            metadataHeaders: ['From', 'Subject', 'Date']
          });

          const headers = details.data.payload.headers;
          return {
            id: msg.id,
            threadId: msg.threadId,
            from: headers.find((h: any) => h.name === 'From')?.value,
            subject: headers.find((h: any) => h.name === 'Subject')?.value,
            date: headers.find((h: any) => h.name === 'Date')?.value,
            snippet: details.data.snippet
          };
        })
      );

      return detailedMessages;
    } catch (error: any) {
      console.error(`[${this.config.agentId}] Error listing messages:`, error);
      throw new Error(`Error listing messages: ${error.message}`);
    }
  }

  /**
   * Get details of a specific message
   */
  async getMessage(messageId: string): Promise<any> {
    await this.initialize();

    try {
      console.error(`[${this.config.agentId}] Fetching message: ${messageId}`);

      const res = await this.gmail.users.messages.get({
        userId: 'me',
        id: messageId,
        format: 'full'
      });

      const message = res.data;
      const headers = message.payload.headers;

      return {
        id: message.id,
        threadId: message.threadId,
        labelIds: message.labelIds,
        snippet: message.snippet,
        from: headers.find((h: any) => h.name === 'From')?.value,
        to: headers.find((h: any) => h.name === 'To')?.value,
        subject: headers.find((h: any) => h.name === 'Subject')?.value,
        date: headers.find((h: any) => h.name === 'Date')?.value,
        body: this.getBody(message.payload)
      };
    } catch (error: any) {
      console.error(`[${this.config.agentId}] Error getting message:`, error);
      throw new Error(`Error getting message: ${error.message}`);
    }
  }

  /**
   * Search messages using Gmail query syntax
   */
  async searchMessages(params: SearchMessagesParams): Promise<MessageDetails[]> {
    await this.initialize();

    try {
      const { query, maxResults = 10 } = params;

      console.error(`[${this.config.agentId}] Searching: "${query}"`);

      const res = await this.gmail.users.messages.list({
        userId: 'me',
        q: query,
        maxResults
      });

      const messages = res.data.messages || [];

      if (messages.length === 0) {
        return [];
      }

      // Get details for each message
      const detailedMessages = await Promise.all(
        messages.map(async (msg: any) => {
          const details = await this.gmail.users.messages.get({
            userId: 'me',
            id: msg.id,
            format: 'metadata',
            metadataHeaders: ['From', 'Subject', 'Date']
          });

          const headers = details.data.payload.headers;
          return {
            id: msg.id,
            threadId: msg.threadId,
            from: headers.find((h: any) => h.name === 'From')?.value,
            subject: headers.find((h: any) => h.name === 'Subject')?.value,
            date: headers.find((h: any) => h.name === 'Date')?.value,
            snippet: details.data.snippet
          };
        })
      );

      return detailedMessages;
    } catch (error: any) {
      console.error(`[${this.config.agentId}] Error searching messages:`, error);
      throw new Error(`Error searching messages: ${error.message}`);
    }
  }

  /**
   * Extract email body from payload
   */
  private getBody(payload: any): string {
    let body = '';

    if (payload.body && payload.body.data) {
      body = Buffer.from(payload.body.data, 'base64').toString('utf-8');
    } else if (payload.parts) {
      payload.parts.forEach((part: any) => {
        if (part.mimeType === 'text/plain' && part.body && part.body.data) {
          body += Buffer.from(part.body.data, 'base64').toString('utf-8');
        } else if (part.mimeType === 'text/html' && part.body && part.body.data && !body) {
          body += Buffer.from(part.body.data, 'base64').toString('utf-8');
        }
      });
    }

    return body;
  }
}
