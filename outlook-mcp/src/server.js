import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { getMailList, getFullMail, } from "./outlook.js";
// =========================
// MCP SERVER
// =========================
const server = new Server({
    name: "outlook-mcp",
    version: "1.0.0",
}, {
    capabilities: {
        tools: {},
    },
});
// =========================
// TOOL LIST
// =========================
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "getMailList",
                description: "Get latest Outlook emails",
                inputSchema: {
                    type: "object",
                    properties: {
                        limit: {
                            type: "number",
                        },
                    },
                },
            },
            {
                name: "getFullMail",
                description: "Get full Outlook email",
                inputSchema: {
                    type: "object",
                    properties: {
                        id: {
                            type: "string",
                        },
                    },
                    required: ["id"],
                },
            },
        ],
    };
});
// =========================
// TOOL EXECUTION
// =========================
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    // =====================
    // getMailList
    // =====================
    if (name === "getMailList") {
        const mails = await getMailList(Number(args?.limit || 10));
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(mails, null, 2),
                },
            ],
        };
    }
    // =====================
    // getFullMail
    // =====================
    if (name === "getFullMail") {
        const mail = await getFullMail(String(args?.id));
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(mail, null, 2),
                },
            ],
        };
    }
    throw new Error("Unknown tool");
});
// =========================
// START SERVER
// =========================
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
}
main().catch(console.error);
