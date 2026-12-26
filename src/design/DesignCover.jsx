import { coverOf } from "./covers";
import MagPage, { useDefaults } from "./MagPage";
import "./cover.css";

function Drawn({ template, label }) {
  const data = useDefaults(template.id);
  return <MagPage flat className="cv" templateId={template.id} data={data?.textStyles && data} label={label} />;
}

// The cover of any design. The ones made in the design studio have no picture
// of their cover, so the real page is drawn instead.
export default function DesignCover({ template, label, eager, ...rest }) {
  if (template.baseId) return <Drawn template={template} label={label} />;
  return <img src={coverOf(template)} alt={label || ""} loading={eager ? undefined : "lazy"} decoding="async" {...rest} />;
}
