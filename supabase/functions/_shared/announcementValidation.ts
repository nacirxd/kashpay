export function validateAnnouncement(input: { title?: unknown; message?: unknown }) {
  if (typeof input.title !== "string" || typeof input.message !== "string") return null;
  const title = input.title.trim();
  const message = input.message.trim();
  if (!title || title.length > 120 || !message || message.length > 2000) return null;
  return { title, message };
}