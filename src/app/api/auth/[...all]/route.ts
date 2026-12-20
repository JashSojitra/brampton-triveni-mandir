import { auth, isAuthConfigured } from "@/lib/auth";
import { ensureSchema } from "@/lib/schema";

async function handle(req: Request) {
  if (!isAuthConfigured) return Response.json({ error: "Google sign-in isn't set up yet. See docs/ADMIN.md." }, { status: 503 });
  await ensureSchema();
  return auth().handler(req);
}

export const GET = handle;
export const POST = handle;
