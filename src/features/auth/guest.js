/** ゲスト device-id(localStorage)。Clerk 未サインイン時の所有者スコープ。`guest_` 接頭辞。 */
const KEY = 'tb_guest_id';
function uuid() {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
        return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
}
export function getGuestId() {
    if (typeof localStorage === 'undefined')
        return `guest_ephemeral`;
    let id = localStorage.getItem(KEY);
    if (!id || !id.startsWith('guest_')) {
        id = `guest_${uuid()}`;
        localStorage.setItem(KEY, id);
    }
    return id;
}
/** サインイン → linkGuest 完了後にゲスト id を破棄(再生成防止)。 */
export function clearGuestId() {
    if (typeof localStorage !== 'undefined')
        localStorage.removeItem(KEY);
}
