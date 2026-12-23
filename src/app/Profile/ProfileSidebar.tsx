import { useState, useEffect } from "react";
import Image from "next/image";
import type { ProfileData } from "@/app/lib/types";

export default function ProfileSidebar({
  profile,
  isEditing,
  onEdit,
  onCancel,
  onSave,
  onImageUpload,
  onSignOut,
}: {
  profile: ProfileData;
  isEditing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: (data: ProfileData) => void;
  onImageUpload: (file: File) => void;
  onSignOut: () => void;
}) {
  const [form, setForm] = useState(profile);

  useEffect(() => {
    setForm((prev) =>
      isEditing
        ? { ...prev, profileImageUrl: profile.profileImageUrl }
        : profile,
    );
  }, [isEditing, profile]);

  return (
    <aside className="md:col-span-1">
      <section className="panel-light top-20 p-6">
        <figure className="group relative mx-auto mb-4 size-32 shrink-0 overflow-hidden rounded-full border-2 border-stone-900 bg-zinc-200">
          {profile.profileImageUrl ? (
            <Image
              src={profile.profileImageUrl}
              alt="Profile"
              fill
              className="object-cover"
              sizes="128px"
            />
          ) : (
            <span className="grid size-full place-content-center text-4xl">
              🎤
            </span>
          )}

          {isEditing && (
            <label className="absolute inset-0 grid cursor-pointer place-content-center bg-stone-900 text-xs font-bold text-zinc-200 opacity-0 transition-opacity group-hover:opacity-100">
              {profile.profileImageUrl ? "Change" : "Upload"}
              <input
                type="file"
                className="sr-only"
                accept="image/*"
                onChange={(e) =>
                  e.target.files?.[0] && onImageUpload(e.target.files[0])
                }
              />
            </label>
          )}
        </figure>

        {isEditing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSave(form);
            }}
            className="grid gap-4 text-left"
          >
            <div>
              <label
                htmlFor="profile-name"
                className="text-xs font-bold uppercase opacity-60"
              >
                Stage Name
              </label>
              <input
                id="profile-name"
                name="name"
                className="input-amber-soft mt-1"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                autoComplete="name"
              />
            </div>
            <div>
              <label
                htmlFor="profile-bio"
                className="text-xs font-bold uppercase opacity-60"
              >
                Bio
              </label>
              <textarea
                id="profile-bio"
                name="bio"
                className="input-amber-soft mt-1 resize-none text-sm text-stone-900"
                rows={4}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                autoComplete="off"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button type="submit" className="btn-primary text-sm">
                Save
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="rounded-2xl border border-stone-500 py-2 text-sm font-bold hover:bg-stone-400"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center">
            <h2 className="my-2 text-2xl italic">
              {profile.name || "Anonymous Comic"}
            </h2>
            <div className="mx-auto mb-4 h-0.5 w-16 bg-amber-700" />
            <p className="my-6 text-stone-900 italic">
              {profile.bio ? `"${profile.bio}"` : "No bio set."}
            </p>
            <div className="mt-4 grid gap-3">
              <button onClick={onEdit} className="btn-dark mx-auto w-3/4">
                Edit Profile
              </button>
              <button
                onClick={onSignOut}
                className="mx-auto text-sm font-bold text-red-700 underline hover:text-red-600"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}
      </section>
    </aside>
  );
}
