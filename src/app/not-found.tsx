import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p>
        That page doesn&apos;t exist. Try the <Link href="/roadmap">roadmap</Link> or{" "}
        <Link href="/search">search</Link>.
      </p>
    </>
  );
}
