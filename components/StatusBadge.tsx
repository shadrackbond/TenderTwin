import {
  AlertTriangle,
  CheckCircle2,
  CircleDot,
  Clock3,
} from "lucide-react";

export default function StatusBadge({
  value,
}: {
  value: string;
}) {
  const normalized = value.toLowerCase().replaceAll("_", "-");
  const Icon =
    normalized === "ready" ||
    normalized === "bid" ||
    normalized === "qualified" ||
    normalized === "verified"
      ? CheckCircle2
      : normalized === "new"
        ? Clock3
        : normalized.includes("risk") ||
            normalized.includes("missing") ||
            normalized === "no-bid"
          ? AlertTriangle
          : CircleDot;

  return (
    <span className={"status-badge " + normalized}>
      <Icon size={12} />
      {value
        .replaceAll("-", " ")
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())}
    </span>
  );
}
