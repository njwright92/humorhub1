"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "../components/ToastContext";
import { deleteSavedEvent } from "@/app/actions/events";
import { updateProfile } from "@/app/actions/profile";
import { useSession } from "@/app/components/SessionContext";
import type { SavedEvent, ProfileData } from "@/app/lib/types";
import DeleteConfirmModal from "./DeleteConfirmModal";
import ProfileSidebar from "./ProfileSidebar";
import SavedEventsPanel from "./SavedEventsPanel";

export default function ProfileClient({
  initialProfile,
  initialSavedEvents,
}: {
  initialProfile: ProfileData;
  initialSavedEvents: SavedEvent[];
}) {
  const { showToast } = useToast();
  const router = useRouter();
  const { setSignedIn } = useSession();

  const [profile, setProfile] = useState(initialProfile);
  const [savedEvents, setSavedEvents] = useState(initialSavedEvents);
  const [isEditing, setIsEditing] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const handleImageChange = async (file: File) => {
    if (!/^image\/(avif|gif|jpeg|png|webp)$/.test(file.type)) {
      showToast("Upload a PNG, JPG, WEBP, GIF, or AVIF image", "error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("Image must be 5MB or less", "error");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/profile/image", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const result = (await res.json().catch(() => null)) as {
        success?: boolean;
        imageUrl?: string;
        error?: string;
      } | null;

      if (
        res.ok &&
        result?.success &&
        typeof result.imageUrl === "string" &&
        result.imageUrl.length > 0
      ) {
        const imageUrl = result.imageUrl;
        setProfile((prev) => ({ ...prev, profileImageUrl: imageUrl }));
        showToast("Image updated!", "success");
        return;
      }

      showToast(result?.error ?? "Upload failed", "error");
    } catch {
      showToast("Upload failed", "error");
    }
  };

  const handleSaveProfile = async (formData: ProfileData) => {
    const nextProfile: ProfileData = {
      ...profile,
      ...formData,
      name: formData.name.trim(),
      bio: formData.bio.trim(),
      profileImageUrl: profile.profileImageUrl || formData.profileImageUrl,
    };
    const result = await updateProfile(nextProfile);
    if (result.success) {
      setProfile(nextProfile);
      setIsEditing(false);
      showToast("Profile updated!", "success");
      return;
    }

    showToast(result.error ?? "Failed to save profile", "error");
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setSignedIn(false);
    router.push("/");
  };

  return (
    <div className="page-content animate-slide-in gap-8 lg:grid-cols-3">
      <ProfileSidebar
        profile={profile}
        isEditing={isEditing}
        onEdit={() => setIsEditing(true)}
        onCancel={() => setIsEditing(false)}
        onSave={handleSaveProfile}
        onImageUpload={handleImageChange}
        onSignOut={handleSignOut}
      />

      <SavedEventsPanel
        savedEvents={savedEvents}
        onDelete={(id, name) => setPendingDelete({ id, name })}
      />

      {pendingDelete && (
        <DeleteConfirmModal
          eventName={pendingDelete.name}
          onClose={() => setPendingDelete(null)}
          onConfirm={async () => {
            const res = await deleteSavedEvent(pendingDelete.id);
            if (res.success) {
              setSavedEvents((s) => s.filter((e) => e.id !== pendingDelete.id));
            } else {
              showToast(res.error ?? "Failed to remove saved event", "error");
            }
            setPendingDelete(null);
          }}
        />
      )}
    </div>
  );
}
