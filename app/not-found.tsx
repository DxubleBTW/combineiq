import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center">
      <div
        className="text-7xl font-bold font-mono mb-4"
        style={{ color: "var(--border)" }}
      >
        404
      </div>
      <h1 className="text-2xl font-bold mb-2">Page not found</h1>
      <p className="text-[var(--muted)] mb-8 text-sm">
        This route doesn&apos;t exist, like a receiver with no 40 time.
      </p>
      <Link href="/" className="btn-primary">
        Back to home
      </Link>
    </div>
  );
}
