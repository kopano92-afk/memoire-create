import { barWidths } from "./cover";

// Decorative bars at the bottom of a till slip.
export default function Barcode({ seed = 11, className = "mc-barcode" }) {
  const next = barWidths(seed);
  const bars = [];
  for (let x = 0; x < 300;) {
    const [bar, gap] = next();
    bars.push(<rect key={x} x={x} width={bar / 1.6} height="54" />);
    x += (bar + gap) / 1.6;
  }
  return <svg className={className} viewBox="0 0 300 54" preserveAspectRatio="none" aria-hidden="true">{bars}</svg>;
}
