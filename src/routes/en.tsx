import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { homeHead, siteContentQuery } from "@/components/site/shared";
import { SitePage } from "@/components/site/SitePage";

export const Route = createFileRoute("/en")({
  loader: ({ context }) => context.queryClient.ensureQueryData(siteContentQuery),
  head: ({ loaderData }) => homeHead("en", loaderData),
  component: () => <SitePage lang="en" />,
  errorComponent: HomeError,
  notFoundComponent: () => <p className="p-10 text-center">Page not found.</p>,
});

function HomeError({ reset }: ErrorComponentProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <h1 className="text-3xl">We couldn't load this page</h1>
      <button type="button" onClick={reset} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
        Try again
      </button>
    </div>
  );
}
