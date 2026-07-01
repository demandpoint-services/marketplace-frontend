import { getMyArtisanProfile } from "./api";

export async function redirectAuthenticatedUser(user, token, router) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));

  document.cookie = `token=${token}; path=/; max-age=604800; samesite=lax`;

  if (!user.profileCompleted) {
    router.push("/setup-account");
    return;
  }

  if (user.role === "artisan") {
    const profile = await getMyArtisanProfile(token);

    router.push(profile?._id ? "/dashboard" : "/artisan/setup");
    return;
  }

  router.push("/dashboard");
}
