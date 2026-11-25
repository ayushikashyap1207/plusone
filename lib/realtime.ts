import Pusher from "pusher";

const globalForPusher = globalThis as unknown as {
  __plusonePusher?: Pusher | null;
};

export function realtimeEnabled() {
  return Boolean(
    process.env.PUSHER_APP_ID &&
      process.env.PUSHER_KEY &&
      process.env.PUSHER_SECRET &&
      process.env.PUSHER_CLUSTER,
  );
}

function getPusher(): Pusher | null {
  if (!realtimeEnabled()) return null;
  if (globalForPusher.__plusonePusher === undefined) {
    globalForPusher.__plusonePusher = new Pusher({
      appId: process.env.PUSHER_APP_ID!,
      key: process.env.PUSHER_KEY!,
      secret: process.env.PUSHER_SECRET!,
      cluster: process.env.PUSHER_CLUSTER!,
      useTLS: true,
    });
  }
  return globalForPusher.__plusonePusher;
}

export async function triggerRealtime(channel: string, event: string, data: unknown) {
  const pusher = getPusher();
  if (!pusher) return { sent: false };
  try {
    await pusher.trigger(channel, event, data);
    return { sent: true };
  } catch (error) {
    console.error("[PlusOne] Pusher trigger failed", error);
    return { sent: false };
  }
}

export async function authorizeRealtimeChannel(socketId: string, channelName: string) {
  const pusher = getPusher();
  if (!pusher) return null;
  return pusher.authorizeChannel(socketId, channelName);
}
