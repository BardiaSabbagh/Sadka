/**
 * BACK-END SEAM
 * The account popup calls these two functions and knows nothing else about accounts.
 * In the demo they send and store nothing. To connect a database:
 *   1. add route handlers, e.g. src/app/api/auth/sign-in/route.ts and sign-up/route.ts
 *      (validate again on the server, store only a password hash, set an httpOnly session cookie),
 *   2. replace the bodies below with a fetch() to them; return "ok" on success and throw on failure,
 *   3. show the signed-in state where you need it.
 */
export type Credentials = { identifier: string; password: string };
export type NewAccount = Credentials & { name: string };
export type AuthResult = "ok" | "not-connected";

export async function signIn(credentials: Credentials): Promise<AuthResult> {
  void credentials;
  return "not-connected";
}

export async function signUp(newAccount: NewAccount): Promise<AuthResult> {
  void newAccount;
  return "not-connected";
}
