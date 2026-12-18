/** Gives a new chat its own URL without remounting the page, which would cut off the reply. */
export function showChatAddress(chatId: string): void {
  History.prototype.replaceState.call(
    window.history,
    window.history.state,
    "",
    `/c/${encodeURIComponent(chatId)}`,
  );
}
