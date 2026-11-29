import Link from "next/link";
import { Compass } from "lucide-react";
import { EmptyState } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <h1 className="sr-only">Page not found</h1>
      <EmptyState
        icon={Compass}
        title="Page not found"
        action={
          <Button asChild>
            <Link href="/roadmap" className="no-underline">
              Open the roadmap
            </Link>
          </Button>
        }
      >
        That page doesn&apos;t exist. Try the roadmap or <Link href="/search">search</Link>.
      </EmptyState>
    </>
  );
}
