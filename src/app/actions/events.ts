"use server";

import { revalidatePath } from "next/cache";
import { COLLECTIONS } from "@/app/lib/constants";
import { pickSavedEventFields } from "@/app/lib/saved-events";
import { extractCityFromLocation } from "@/app/lib/utils";
import { requireUserId, type ActionResult } from "./shared";

export async function saveEvent(
  eventData: Record<string, unknown>,
): Promise<ActionResult> {
  const uid = await requireUserId();
  if (!uid) return { success: false, error: "Not signed in" };

  const eventId = eventData.id;
  if (typeof eventId !== "string" || eventId.length === 0) {
    return { success: false, error: "Event ID is required" };
  }

  const dataToSave: Record<string, unknown> = {
    eventId,
    userId: uid,
    savedAt: new Date().toISOString(),
    ...pickSavedEventFields(eventData),
  };

  if (
    typeof dataToSave.normalizedCity !== "string" ||
    dataToSave.normalizedCity.trim().length === 0
  ) {
    dataToSave.normalizedCity = extractCityFromLocation(
      typeof eventData.location === "string" ? eventData.location : "",
    );
  }

  try {
    const { getServerDb } = await import("@/app/lib/firestore");
    const db = getServerDb();
    const userEventId = `${uid}_${eventId}`;
    await db
      .collection(COLLECTIONS.savedEvents)
      .doc(userEventId)
      .set(dataToSave);
    revalidatePath("/Profile");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to save event" };
  }
}

export async function deleteSavedEvent(eventId: string): Promise<ActionResult> {
  const uid = await requireUserId();
  if (!uid) return { success: false, error: "Not signed in" };

  if (!eventId) {
    return { success: false, error: "Event ID is required" };
  }

  try {
    const { getServerDb } = await import("@/app/lib/firestore");
    const db = getServerDb();
    const savedEvents = db.collection(COLLECTIONS.savedEvents);

    const userEventId = `${uid}_${eventId}`;
    const eventRef = savedEvents.doc(userEventId);
    let eventDoc = await eventRef.get();

    if (!eventDoc.exists) {
      const legacyRef = savedEvents.doc(eventId);
      const legacyDoc = await legacyRef.get();
      if (legacyDoc.exists) {
        eventDoc = legacyDoc;
      } else {
        return { success: false, error: "Event not found" };
      }
    }

    const data = eventDoc.data();
    if (data?.userId && data.userId !== uid) {
      return { success: false, error: "Unauthorized to delete this event" };
    }

    await eventDoc.ref.delete();
    revalidatePath("/Profile");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to delete event" };
  }
}
