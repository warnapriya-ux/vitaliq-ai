import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

// The super admin console. Every /command screen sits behind this gate, so a
// member who types the URL is sent back to their own app instead of seeing a
// working-looking admin shell.
export const Route = createFileRoute("/_authed/_console/command")({
  ssr: false,
  beforeLoad: ({ context }) => {
    if (context.user?.role !== "admin") throw redirect({ to: "/" });
  },
  component: () => <Outlet />,
});