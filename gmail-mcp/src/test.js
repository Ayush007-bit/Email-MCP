import { getMailList, getFullMail } from "./gmail.js";
async function run() {
    // Get recent mails
    const mails = await getMailList(5);
    console.log("\nRecent mails:\n");
    console.log(mails);
    // Get first mail fully
    if (mails.length > 0 && mails[0].id) {
        const firstMail = await getFullMail(mails[0].id);
        console.log("\nFull first mail:\n");
        console.log(firstMail);
    }
}
run().catch(console.error);
