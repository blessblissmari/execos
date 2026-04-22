import { loadConfig } from '../config';

/**
 * MCP / OpenClaw adapter.
 *
 * ExecOS does NOT depend on MCP at runtime. This adapter exposes a small,
 * stable interface so that when ENABLE_AGENT_MODE=true and an MCP server
 * URL is configured, ExecOS can discover and execute external tools.
 *
 * When disabled (default), discoverTools() returns an empty list and
 * executeTool() throws. This keeps the MVP self-contained.
 */

export interface Tool {
  name: string;
  description: string;
  inputSchema?: Record<string, unknown>;
}

export interface ToolCallResult {
  ok: boolean;
  output?: unknown;
  error?: string;
}

export interface MCPAdapter {
  enabled(): boolean;
  discoverTools(): Promise<Tool[]>;
  executeTool(name: string, input: Record<string, unknown>): Promise<ToolCallResult>;
}

export class DefaultMCPAdapter implements MCPAdapter {
  private config = loadConfig();

  enabled(): boolean {
    return this.config.agentMode && !!this.config.mcpServerUrl;
  }

  async discoverTools(): Promise<Tool[]> {
    if (!this.enabled()) return [];
    // Intentionally minimal — implementers can plug in @modelcontextprotocol/sdk
    // or an OpenClaw client here without changing callers.
    return [
      {
        name: 'example.echo',
        description: 'Echoes the input (placeholder until a real MCP client is wired up).',
      },
    ];
  }

  async executeTool(name: string, input: Record<string, unknown>): Promise<ToolCallResult> {
    if (!this.enabled()) {
      return { ok: false, error: 'Agent mode disabled (set ENABLE_AGENT_MODE=true and MCP_SERVER_URL).' };
    }
    if (name === 'example.echo') {
      return { ok: true, output: input };
    }
    return { ok: false, error: `Unknown tool: ${name}` };
  }
}

export const mcp: MCPAdapter = new DefaultMCPAdapter();
