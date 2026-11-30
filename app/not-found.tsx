import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16">
      <h1 className="text-[38px]">That page is not on record</h1>
      <p className="mt-2 text-mute">The tool may have been removed, or the link is wrong.</p>
      <Link href="/tools" className="btn btn-primary mt-6">
        Explore tools
      </Link>
    </div>
  );
}
