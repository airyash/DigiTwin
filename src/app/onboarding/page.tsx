import type { Metadata } from "next";
import { OnboardingFlow } from "@/components/onboarding-flow";
export const metadata: Metadata = { title: "Build your foundation" };
export default function OnboardingPage() { return <OnboardingFlow />; }
