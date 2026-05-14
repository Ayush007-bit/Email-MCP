import fs from "fs";
import { PublicClientApplication } from "@azure/msal-node";
import dotenv from "dotenv";
dotenv.config();
const config = {
    auth: {
        clientId: process.env.CLIENT_ID,
        authority: process.env.AUTHORITY,
    },
};
const pca = new PublicClientApplication(config);
const SCOPES = [
    "https://graph.microsoft.com/Mail.Read"
];
async function authenticate() {
    const deviceCodeRequest = {
        scopes: SCOPES,
        deviceCodeCallback: (response) => {
            console.log("\nLogin required:\n");
            console.log(response.message);
        },
    };
    const result = await pca.acquireTokenByDeviceCode(deviceCodeRequest);
    fs.writeFileSync("token.json", JSON.stringify(result, null, 2));
    console.log("\nToken saved successfully!");
}
authenticate().catch(console.error);
