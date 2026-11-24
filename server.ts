import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const server = new McpServer({
  name: "aegis-mcp-core",
  version: "0.1.0",
});

// Tool 1: Git repository ki current status aur recent commits check karna
server.tool(
  "inspect_git_repo",
  "Inspect current Git branch, status, and recent commits in the workspace",
  {},
  async () => {
    try {
      const cwd = process.cwd();
      const status = execSync("git status --short", { cwd, encoding: "utf-8" }).trim() || "clean";
      const log = execSync("git log -n 5 --oneline", { cwd, encoding: "utf-8" }).trim() || "no commits yet";

      return {
        content: [
          {
            type: "text",
            text: `Workspace: ${cwd}\nGit Status:\n${status}\n\nRecent Commits:\n${log}`,
          },
        ],
      };
    } catch (err) {
      return {
        content: [{ type: "text", text: `Git inspection failed: ${(err as Error).message}` }],
        isError: true,
      };
    }
  }
);

// Tool 2: Workspace ke andar kisi file ko safely read karna
server.tool(
  "read_workspace_file",
  "Safely read a text file inside the current workspace",
  {
    filePath: z.string().describe("Relative path of the file inside the workspace"),
  },
  async ({ filePath }) => {
    try {
      const rootDir = path.resolve(process.cwd());
      const resolvedPath = path.resolve(rootDir, filePath);

      // Path traversal rokne ke liye check ki file workspace ke bahar na jaye
      if (!resolvedPath.startsWith(rootDir + path.sep) && resolvedPath !== rootDir) {
        return {
          content: [{ type: "text", text: "Access denied: path is outside workspace." }],
          isError: true,
        };
      }

      const content = fs.readFileSync(resolvedPath, "utf-8");
      return {
        content: [{ type: "text", text: content }],
      };
    } catch (err) {
      return {
        content: [{ type: "text", text: `Could not read file: ${(err as Error).message}` }],
        isError: true,
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Aegis MCP Server running on stdio...");
}

main().catch((error) => {
  console.error("Fatal error in Aegis MCP Server:", error);
  process.exit(1);
});

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

// 1. MCP Server banaya
const server = new McpServer({
  name: "aegis-mcp-core",
  version: "0.1.0",
});

// 2. Sirf ek simple tool banaya
server.tool(
  "hello_aegis",
  "Check if Aegis MCP server is alive",
  {},
  async () => {
    return {
      content: [{ type: "text", text: "Namaste! Aegis MCP is ready." }],
    };
  }
);

// 3. Server ko terminal stdio se start kiya
const transport = new StdioServerTransport();
await server.connect(transport);