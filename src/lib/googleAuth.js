import { googleLogin } from "./api";
import { redirectAuthenticatedUser } from "./authRedirect";

export async function handleGoogleLogin(credentialResponse, router) {
  try {
    const data = await googleLogin({
      credential: credentialResponse.credential,
    });

    await redirectAuthenticatedUser(data.user, data.token, router);
  } catch (err) {
    console.error(err);
    alert("Google sign in failed");
  }
}
