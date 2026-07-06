import { getMyArtisanProfile } from "./api";

export async function redirectAuthenticatedUser(user, token, router) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));

  document.cookie = `token=${token}; path=/; max-age=604800; samesite=lax`;

  if (!user.isVerified) {
    localStorage.setItem("pendingVerificationEmail", user.email);

    router.push("/verify-email");

    return;
  }

  if (!user.profileCompleted) {
    router.push("/setup-account");
    return;
  }

  if (user.role === "artisan") {
    router.push("/artisan/dashboard");
    return;
  }

  router.push("/");
}
