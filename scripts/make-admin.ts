// Usage: npm run admin -- you@example.com   (create the account on the website first)
import { collections } from "../lib/server/db.ts";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) { console.log("Usage: npm run admin -- you@example.com"); process.exit(1); }
const { users } = await collections();
const { matchedCount } = await users.updateOne({ email }, { $set: { role: "admin" } });
console.log(matchedCount ? `${email} is now an admin.` : `No account with ${email}. Sign up on the website first.`);
process.exit(matchedCount ? 0 : 1);
