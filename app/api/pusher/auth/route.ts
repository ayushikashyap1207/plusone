import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getConversationById } from "@/lib/queries";
import { authorizeRealtimeChannel, realtimeEnabled } from "@/lib/realtime";

export async function POST(request: Request) {
  if (!realtimeEnabled()) {
    return NextResponse.json({ error: "Realtime chat is not configured." }, { status: 404 });
  }

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const raw = await request.text();
  const params = new URLSearchParams(raw);
  const socketId = params.get("socket_id");
  const channelName = params.get("channel_name");
  if (!socketId || !channelName) {
    return NextResponse.json({ error: "Invalid Pusher authentication request." }, { status: 400 });
  }

  const match = channelName.match(/^private-conversation-(.+)$/);
  if (!match) return NextResponse.json({ error: "Unknown channel." }, { status: 403 });

  const conversation = await getConversationById(match[1], user.id);
  if (!conversation) return NextResponse.json({ error: "Not a participant." }, { status: 403 });

  const auth = await authorizeRealtimeChannel(socketId, channelName);
  return NextResponse.json(auth);
}
