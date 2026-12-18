import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { ChatView } from "@/components/chat-view";
export const metadata: Metadata = { title: "Twin chat" };
export default function ChatPage() { return <AppShell><ChatView /></AppShell>; }
