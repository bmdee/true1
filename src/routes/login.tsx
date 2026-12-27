import { createFileRoute } from "@tanstack/react-router";
import { HostLogin } from "@/components/host-login";

export const Route = createFileRoute("/login")({ component: HostLogin });
