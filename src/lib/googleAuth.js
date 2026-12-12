import { googleLogin } from "./api";
import { redirectAuthenticatedUser } from "./authRedirect";

const messages = {
  GOOGLE_LINK_REQUIRED: "Sign in with your DemandPoint password, then link Google in Security settings.",
  GOOGLE_IDENTITY_CONFLICT: "This Google account cannot be linked. Contact DemandPoint support.",
  GOOGLE_ACCOUNT_SUSPENDED: "This DemandPoint account is suspended.",
  GOOGLE_EMAIL_VERIFICATION_REQUIRED: "Verify your email through DemandPoint registration before linking Google.",
  GOOGLE_REAUTH_REQUIRED: "Enter your current DemandPoint password and try again.",
  GOOGLE_SESSION_EXPIRED: "Sign in to DemandPoint again before linking Google.",
  GOOGLE_CREDENTIAL_STALE: "Open Google Sign-In again to link your account.",
};

export function googleErrorMessage(code) {
  return Object.hasOwn(messages, code) ? messages[code] : "Google sign-in could not finish. Please try again.";
}

export async function handleGoogleLogin(credentialResponse, router, setError) {
  setError("");
  try {
    if (!credentialResponse.credential) throw new Error("Missing credential");
    const data = await googleLogin({ credential: credentialResponse.credential });
    if (!data?.success || !data.user || !data.token) {
      setError(googleErrorMessage(data?.code));
      return;
    }
    await redirectAuthenticatedUser(data.user, data.token, router);
  } catch {
    setError(googleErrorMessage());
  }
}
