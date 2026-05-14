import fs from "fs";
import path from "path";

import { fileURLToPath } from "url";

import {
  Client,
} from "@microsoft/microsoft-graph-client";

import "isomorphic-fetch";

// =========================
// ABSOLUTE PATHS
// =========================
const __filename = fileURLToPath(
  import.meta.url
);

const __dirname =
  path.dirname(__filename);

const tokenPath = path.join(
  __dirname,
  "../token.json"
);

// =========================
// LOAD TOKEN
// =========================
const tokenData = JSON.parse(
  fs.readFileSync(tokenPath, "utf-8")
);

const accessToken =
  tokenData.accessToken;

// =========================
// GRAPH CLIENT
// =========================
const client = Client.init({
  authProvider: (done) => {
    done(null, accessToken);
  },
});

// =========================
// GET MAIL LIST
// =========================
export async function getMailList(
  limit = 10
) {
  const response = await client
    .api("/me/messages")
    .top(limit)
    .select("id,subject,from")
    .get();

  return response.value.map(
    (mail: any) => ({
      id: mail.id,
      subject: mail.subject,

      sender:
        mail.from?.emailAddress
          ?.address ||
        "Unknown Sender",
    })
  );
}

// =========================
// GET FULL MAIL
// =========================
export async function getFullMail(
  id: string
) {
  const mail = await client
    .api(`/me/messages/${id}`)
    .get();

  return {
    id: mail.id,

    subject: mail.subject,

    sender:
      mail.from?.emailAddress
        ?.address ||
      "Unknown Sender",

    body:
      mail.body?.content || "",
  };
}