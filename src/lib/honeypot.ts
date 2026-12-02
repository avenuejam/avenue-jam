/**
 * Simple bot trap: a field real visitors never see or fill in (hidden via
 * CSS, not type="hidden", so unsophisticated bots that blindly fill every
 * text input still trip it). If it's non-empty, the submission is treated
 * as spam and silently dropped — callers should still return their normal
 * "success" state so the bot doesn't learn anything changed.
 */
export function isSpamSubmission(formData: FormData): boolean {
  const value = formData.get("hp_field");
  return typeof value === "string" && value.trim().length > 0;
}
