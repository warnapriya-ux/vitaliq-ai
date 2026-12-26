import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";

// The professional workspace is for admins and registered professionals only.
// A member who types the URL goes back to their own app.
export const Route = createFileRoute("/_authed/_console/console")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    if (context.user?.role === "admin") return;
    const [dietitian, instructor] = await Promise.all([
      base44.entities.Dietitian.filter({ user_id: context.user.id }, { limit: 1 }),
      base44.entities.GymInstructor.filter({ user_id: context.user.id }, { limit: 1 }),
    ]);
    if (dietitian.items?.length || instructor.items?.length) return;
    throw redirect({ to: "/" });
  },
  component: () => <Outlet />,
});