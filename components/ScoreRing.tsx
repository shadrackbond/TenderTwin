export default function ScoreRing({
  score,
  size = "large",
}: {
  score: number;
  size?: "small" | "large";
}) {
  const tone = score >= 80 ? "strong" : score >= 60 ? "review" : "weak";
  return (
    <div
      className={"score-ring " + tone + " " + size}
      style={{ "--score": score * 3.6 + "deg" } as React.CSSProperties}
      aria-label={"Opportunity score " + score + " out of 100"}
    >
      <div>
        <strong>{score}</strong>
        <span>/100</span>
      </div>
    </div>
  );
}
