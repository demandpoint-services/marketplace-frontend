import { Pencil, Trash2 } from "lucide-react";

function ProfileDetail({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/30 p-4">
      <p className="text-xs text-white/35">{label}</p>
      <p className="mt-2 text-sm font-medium capitalize text-white/80">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default function ProfileTab({ user, onDeleteAccount }) {
  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 sm:p-7">
        <div className="mb-7">
          <h2 className="text-2xl font-semibold">Professional profile</h2>
          <p className="mt-2 text-sm text-white/45">
            Keep your details accurate so clients can make informed booking
            decisions.
          </p>
        </div>

        <div className="mb-7 flex flex-col gap-5 rounded-2xl border border-white/10 bg-black/30 p-5 sm:flex-row sm:items-center">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.name || "Artisan profile"}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-white/30">
                {user?.name?.charAt(0)?.toUpperCase() || "A"}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-xl font-semibold">
              {user?.name || "Artisan"}
            </h3>
            <p className="mt-1 truncate text-sm text-white/45">{user?.email}</p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <ProfileDetail label="Full name" value={user?.name} />
          <ProfileDetail label="Email" value={user?.email} />
          <ProfileDetail label="Phone" value={user?.phone} />
          <ProfileDetail label="Location" value={user?.location} />
          <ProfileDetail label="Account type" value={user?.role || "Artisan"} />
          <ProfileDetail
            label="Profile status"
            value={user?.profileCompleted ? "Completed" : "Incomplete"}
          />
          <ProfileDetail
            label="Member since"
            value={
              user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString("en-NG", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : "Unavailable"
            }
          />
          <ProfileDetail
            label="Account verification"
            value={user?.isVerified ? "Verified" : "Not verified"}
          />
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-5">
          <p className="text-sm text-white/40">Professional bio</p>
          <p className="mt-2 text-sm leading-6 text-white/70">
            {user?.bio || "No professional bio has been added."}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            window.location.assign("/settings?section=professional")
          }
          className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-white px-5 text-sm font-semibold text-black"
        >
          <Pencil size={16} />
          Edit profile
        </button>
      </section>

      <section>
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.18em] text-red-400">
          Danger Zone
        </p>
        <div className="rounded-3xl border border-red-500/20 bg-red-500/[0.05] p-5 sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <h3 className="text-lg font-semibold text-red-300">
                Delete your account
              </h3>
              <p className="mt-2 text-sm leading-6 text-white/50">
                Permanently delete your DemandPoint account and associated data.
                This action cannot be undone.
              </p>
            </div>

            <button
              type="button"
              onClick={onDeleteAccount}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-red-600 px-5 text-sm font-semibold"
            >
              <Trash2 size={17} />
              Delete account
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
