/**
 * Cross-tab auth sync via BroadcastChannel.
 *
 * Without this, logging out in one tab leaves other open tabs holding a
 * now-revoked token in memory until their next request 401s — relevant
 * for an EMR where a clinician may have several patient charts open in
 * different tabs and expects "log out" to mean logged out everywhere.
 *
 * Note: the access token itself crosses this channel on login/refresh.
 * This isn't a new attack surface — anything capable of running JS on
 * the page (the actual XSS threat model this whole auth rework is
 * responding to) already has direct access to the tab's memory, tokenStore
 * included. BroadcastChannel is same-origin only and invisible to network
 * observers; it's just how same-origin tabs talk to each other.
 */

type AuthChannelMessage =
    | { type: "login" | "refresh"; accessToken: string; refreshToken?: string }
    | { type: "logout" };

type Handler = (message: AuthChannelMessage) => void;

const CHANNEL_NAME = "auth";

class AuthChannel {
    private channel: BroadcastChannel | null;
    private handlers = new Set<Handler>();

    constructor() {
        this.channel =
            typeof BroadcastChannel !== "undefined"
                ? new BroadcastChannel(CHANNEL_NAME)
                : null;

        this.channel?.addEventListener("message", (event: MessageEvent<AuthChannelMessage>) => {
            this.handlers.forEach((handler) => handler(event.data));
        });
    }

    post(message: AuthChannelMessage): void {
        this.channel?.postMessage(message);
    }

    onMessage(handler: Handler): () => void {
        this.handlers.add(handler);
        return () => this.handlers.delete(handler);
    }
}

export const authChannel = new AuthChannel();
export type { AuthChannelMessage };