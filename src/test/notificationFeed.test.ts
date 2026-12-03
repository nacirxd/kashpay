import { describe, expect, it } from "vitest";
import { buildNotificationFeed, unreadNotifications } from "@/lib/notificationFeed";
import { validateAnnouncement } from "../../supabase/functions/_shared/announcementValidation";

describe("notification center", () => {
  const sales = [
    { id: "paid", valor: 197, status: "approved", created_at: "2026-12-03T11:00:00Z" },
    { id: "pending", valor: 500, status: "pending", created_at: "2026-12-03T12:00:00Z" },
  ];
  it("includes approved sales but never pending payments", () => {
    const items = buildNotificationFeed([], sales);
    expect(items.map((item) => item.id)).toEqual(["sale:paid"]);
  });
  it("combines administrator updates and sales newest first", () => {
    const items = buildNotificationFeed([{ id: "news", title: "Atualização", message: "Novo recurso", created_at: "2026-12-03T11:30:00Z" }], sales);
    expect(items.map((item) => item.kind)).toEqual(["update", "sale"]);
  });
  it("marks notifications through the read timestamp, leaving later updates unread", () => {
    const items = buildNotificationFeed([{ id: "news", title: "Atualização", message: "Novo recurso", created_at: "2026-12-03T11:30:00Z" }], sales);
    expect(unreadNotifications(items, "2026-12-03T11:00:00Z")).toBe(1);
    expect(unreadNotifications(items, "2026-12-03T11:30:00Z")).toBe(0);
  });
  it("requires a nonempty administrator title and message", () => {
    expect(validateAnnouncement({ title: " ", message: "Aviso" })).toBeNull();
    expect(validateAnnouncement({ title: "Aviso", message: " " })).toBeNull();
    expect(validateAnnouncement({ title: " Aviso ", message: " Atualização " })).toEqual({ title: "Aviso", message: "Atualização" });
  });
  it("enforces announcement size limits", () => {
    expect(validateAnnouncement({ title: "a".repeat(121), message: "Aviso" })).toBeNull();
    expect(validateAnnouncement({ title: "Aviso", message: "a".repeat(2001) })).toBeNull();
    expect(validateAnnouncement({ title: "a".repeat(120), message: "a".repeat(2000) })).not.toBeNull();
  });
});