export async function redirectAuthenticatedUser(user, token, router) {
  if (!user || !token) {
    router.replace("/login");
    return;
  }

  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));

  document.cookie = `token=${token}; path=/; max-age=604800; samesite=lax`;

  if (user.isVerified !== true) {
    localStorage.setItem("pendingVerificationEmail", user.email);
    router.replace("/verify-email");
    return;
  }

  localStorage.removeItem("pendingVerificationEmail");

  if (!user.profileCompleted) {
    router.replace("/setup-account");
    return;
  }

  if (user.role === "artisan") {
    router.replace("/artisan/dashboard");
    return;
  }

  if (user.role === "admin") {
    router.replace("/admin/dashboard");
    return;
  }

  router.replace("/dashboard/client");
}
