import fs from "fs";
import readline from "readline";
import { google } from "googleapis";
// Load credentials
const credentials = JSON.parse(fs.readFileSync("credentials.json", "utf-8"));
const client = credentials.installed;
// Create OAuth client
const oauth2Client = new google.auth.OAuth2(client.client_id, client.client_secret, "http://localhost");
// Gmail readonly permission
const SCOPES = [
    "https://www.googleapis.com/auth/gmail.readonly",
];
// Generate login URL
const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
});
console.log("\nOpen this URL in browser:\n");
console.log(authUrl);
// Read auth code from terminal
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});
rl.question("\nPaste authorization code here: ", async (code) => {
    try {
        const { tokens } = await oauth2Client.getToken(code);
        // Save token
        fs.writeFileSync("token.json", JSON.stringify(tokens, null, 2));
        console.log("\nToken saved successfully!");
    }
    catch (err) {
        console.error("Error getting token:", err);
    }
    rl.close();
});
