import { FileQuestion, Home } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty-state large">
      <FileQuestion size={32} />
      <h2>We could not find that workspace page.</h2>
      <p>The link may be outdated or the analysis may only exist in another browser.</p>
      <Link className="button primary" href="/"><Home size={15} /> Return to command center</Link>
    </div>
  );
}
