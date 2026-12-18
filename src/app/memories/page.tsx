import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { MemoryVault } from "@/components/memory-vault";
export const metadata: Metadata = { title: "Memory vault" };
export default function MemoriesPage() { return <AppShell><MemoryVault /></AppShell>; }
