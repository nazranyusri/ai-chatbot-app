// Reject empty or whitespace-only messages
export function isValidMessage(message: string): boolean {
  return message.trim().length > 0;
}
