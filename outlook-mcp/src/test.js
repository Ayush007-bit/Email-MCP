import { getMailList, getFullMail, } from "./outlook.js";
async function run() {
    try {
        const mails = await getMailList(5);
        console.log("\nRecent mails:\n");
        console.log(mails);
        if (mails.length > 0) {
            const firstMail = await getFullMail(mails[0].id);
            console.log("\nFull first mail:\n");
            console.log(firstMail);
        }
    }
    catch (err) {
        console.error("ERROR:");
        console.dir(err, { depth: null });
    }
}
run();
