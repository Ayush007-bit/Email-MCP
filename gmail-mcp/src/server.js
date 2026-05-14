import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { getMailList, getFullMail, } from "./gmail.js";
// Create MCP server
const server = new Server({
    name: "gmail-mcp",
    version: "1.0.0",
}, {
    capabilities: {
        tools: {},
    },
});
// ==============================
// LIST TOOLS
// ==============================
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "getMailList",
                description: "Get recent email list with sender and subject",
                inputSchema: {
                    type: "object",
                    properties: {
                        limit: {
                            type: "number",
                            description: "Number of emails to fetch",
                        },
                    },
                },
            },
            {
                name: "getFullMail",
                description: "Get full email content by ID",
                inputSchema: {
                    type: "object",
                    properties: {
                        id: {
                            type: "string",
                            description: "Email ID",
                        },
                    },
                    required: ["id"],
                },
            },
        ],
    };
});
// ==============================
// TOOL EXECUTION
// ==============================
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    // --------------------------
    // getMailList
    // --------------------------
    if (name === "getMailList") {
        const limit = typeof args?.limit === "number"
            ? args.limit
            : 10;
        const mails = await getMailList(limit);
        return {
            content: [
                {
                    type: "text",
                    text: JSON.stringify(mails, null, 2),
                },
            ],
        };
    }
    // --------------------------
    // getFullMail
    // --------------------------
    if (name === "getFullMail") {
        if (!args ||
            typeof args.id !== "string") {
            throw new Error("Mail ID is required");
        }
        const mail = await getFullMail(args.id);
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
// ==============================
// START SERVER
// ==============================
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Gmail MCP Server Running...");
}
main().catch(console.error);
