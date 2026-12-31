import { auth } from "@/lib/firebase";

/**
 * JSON headers with the signed-in user's Firebase ID token, for calling CS Master
 * API routes that check who is asking (all AI features do).
 */
export async function authJsonHeaders(): Promise<Record<string, string>> {
  const token = await auth.currentUser?.getIdToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}
