"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <>
      <h1>Something went wrong</h1>
      <p>Your progress is safe in this browser.</p>
      <button type="button" onClick={reset}>
        Try again
      </button>
    </>
  );
}
