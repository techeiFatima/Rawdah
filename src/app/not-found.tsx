import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-4xl font-semibold text-olive-900">This path leads nowhere</h1>
      <p className="mt-2 text-ink-soft">The page you were looking for is not in the garden.</p>
      <Link href="/" className="mt-6 rounded-full bg-olive-700 px-5 py-2.5 text-sm font-semibold text-ivory">
        Return to the garden
      </Link>
    </div>
  );
}
