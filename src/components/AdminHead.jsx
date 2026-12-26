import { useLocation } from "react-router-dom";
import { ADMIN_GROUPS } from "../data/adminPages";
import "./admin-nav.css";

// The title of an admin page: a small label, the name with one gold word, and one line of help.
// `children` are the buttons beside it.
export default function AdminHead({ title, gold, help, children }) {
  const { pathname } = useLocation();
  const group = ADMIN_GROUPS.find((g) => g.pages.some((p) => p.path === pathname));
  return (
    <header className="an-head">
      <div>
        {group && <p className="an-eyebrow">{group.label}</p>}
        <h1>{title} <em>{gold}</em></h1>
        {help && <p>{help}</p>}
      </div>
      {children && <div className="an-actions">{children}</div>}
    </header>
  );
}
