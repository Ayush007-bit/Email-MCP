import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { google } from "googleapis";
// =========================
// FIX PATHS
// =========================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const credentialsPath = path.join(__dirname, "..", "credentials.json");
const tokenPath = path.join(__dirname, "..", "token.json");
// =========================
// LOAD FILES
// =========================
const credentials = JSON.parse(fs.readFileSync(credentialsPath, "utf-8"));
const token = JSON.parse(fs.readFileSync(tokenPath, "utf-8"));
const client = credentials.installed;
// =========================
// OAUTH CLIENT
// =========================
const oauth2Client = new google.auth.OAuth2(client.client_id, client.client_secret);
oauth2Client.setCredentials(token);
// =========================
// GMAIL API
// =========================
const gmail = google.gmail({
    version: "v1",
    auth: oauth2Client,
});
// =========================
// GET MAIL LIST
// =========================
export async function getMailList(limit = 10) {
    const response = await gmail.users.messages.list({
        userId: "me",
        maxResults: limit,
    });
    const messages = response.data.messages || [];
    const result = [];
    for (const msg of messages) {
        const mail = await gmail.users.messages.get({
            userId: "me",
            id: msg.id,
        });
        const headers = mail.data.payload?.headers || [];
        const subject = headers.find((h) => h.name === "Subject")?.value ||
            "No Subject";
        const sender = headers.find((h) => h.name === "From")?.value ||
            "Unknown Sender";
        result.push({
            id: msg.id,
            sender,
            subject,
        });
    }
    return result;
}
// =========================
// GET FULL MAIL
// =========================
export async function getFullMail(id) {
    const mail = await gmail.users.messages.get({
        userId: "me",
        id,
    });
    const headers = mail.data.payload?.headers || [];
    const subject = headers.find((h) => h.name === "Subject")?.value ||
        "No Subject";
    const sender = headers.find((h) => h.name === "From")?.value ||
        "Unknown Sender";
    let body = "";
    const parts = mail.data.payload?.parts;
    if (parts) {
        const textPart = parts.find((p) => p.mimeType === "text/plain");
        if (textPart?.body?.data) {
            body = Buffer.from(textPart.body.data, "base64").toString("utf-8");
        }
    }
    else if (mail.data.payload?.body?.data) {
        body = Buffer.from(mail.data.payload.body.data, "base64").toString("utf-8");
    }
    return {
        id,
        sender,
        subject,
        body,
    };
}
