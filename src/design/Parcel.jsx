import MagPage from "./MagPage";
import "./parcel.css";

// A 3D parcel with the customer's own magazine in it.
// "open": the magazine floats over the box. "pack": it drops in, the lid closes and the label goes on.
export default function Parcel({ templateId, data, poster, gift = false, state = "open", to, line, className = "" }) {
  return (
    <div className={`pc ${state} ${gift ? "gift" : ""} ${className}`} role="img" aria-label={state === "pack" ? "Your magazine, packed in its box" : "Your magazine and the box it travels in"}>
      <div className="pc-box">
        <i className="pc-floor" />
        <i className="pc-side n" /><i className="pc-side s" /><i className="pc-side w" /><i className="pc-side e" />
        <div className="pc-mag"><MagPage templateId={templateId} page={0} data={data} poster={poster} /></div>
        <div className="pc-lid">
          <i className="pc-inside" />
          <div className="pc-top">
            <b className="mc-h">Mém<em>oire Create</em></b>
            <span className="pc-label"><b>{to || "You"}</b>{line}</span>
          </div>
        </div>
        <i className="pc-ribbon" /><i className="pc-ribbon across" /><i className="pc-bow" />
      </div>
    </div>
  );
}
