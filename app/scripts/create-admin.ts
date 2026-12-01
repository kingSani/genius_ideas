/**
 * Creates (or promotes) an admin user.
 *
 *   npm run admin:create -- you@example.com "Your Name" "a-strong-password"
 */
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

async function main() {
  const [emailArg, name, password] = process.argv.slice(2);
  if (!emailArg || !name || !password) {
    console.error('Usage: npm run admin:create -- <email> "<name>" "<password>"');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  // Imported after dotenv so DATABASE_URL is available.
  const { eq } = await import("drizzle-orm");
  const { db } = await import("../db");
  const { usersTable } = await import("../db/schema");
  const { hashPassword } = await import("../lib/auth/password");

  const email = emailArg.trim().toLowerCase();
  const [existing] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1);

  const passwordHash = await hashPassword(password);

  if (existing) {
    await db
      .update(usersTable)
      .set({ role: "admin", isActive: true, passwordHash, name })
      .where(eq(usersTable.id, existing.id));
    console.log(`Updated ${email}: now an active admin (password reset).`);
  } else {
    await db.insert(usersTable).values({ email, name, passwordHash, role: "admin" });
    console.log(`Created admin ${email}.`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
