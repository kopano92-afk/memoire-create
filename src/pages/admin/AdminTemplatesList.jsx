import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../firebase/config";
import AdminNavBar from '../../components/AdminNavBar';

export default function AdminTemplatesList() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const snap = await getDocs(collection(db, "templates"));
      setTemplates(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    };
    load();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This can't be undone.`)) return;
    await deleteDoc(doc(db, "templates", id));
    setTemplates(prev => prev.filter(t => t.id !== id));
  };

  if (loading) return <div style={{ padding: 40 }}>Loading templates…</div>;

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", minHeight: "100vh", background: "#faf8f5" }}>
      <AdminNavBar />
      
      <div style={{ padding: 40, maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 26, margin: 0 }}>Templates</h1>
          <button onClick={() => navigate("/admin/templates/new")}
            style={{ padding: "10px 20px", background: "#1a1714", color: "white", border: "none", borderRadius: 3, cursor: "pointer" }}>
            + New template
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 20 }}>
          {templates.map(t => (
            <div key={t.id} style={{ border: "1px solid #d6cfc7", borderRadius: 4, overflow: "hidden", background: "white" }}>
              <div style={{ aspectRatio: "3/4", background: "#f2ede7", display:"flex", alignItems:"center", justifyContent:"center" }}>
                {t.coverImageUrl
                  ? <img src={t.coverImageUrl} alt={t.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                  : <span style={{ color:"#9a9186", fontSize:12 }}>No cover image</span>}
              </div>
              <div style={{ padding: 14 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{t.name}</div>
                <div style={{ fontSize: 12, color: "#8a8178", marginBottom: 10 }}>{t.pageCount} pages · R{t.basePrice}</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => navigate(`/admin/templates/${t.id}`)}
                    style={{ flex:1, padding: "6px 0", fontSize: 12, border: "1px solid #d6cfc7", background: "white", borderRadius: 3, cursor: "pointer" }}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(t.id, t.name)}
                    style={{ padding: "6px 10px", fontSize: 12, border: "1px solid #f2c4c4", color: "#c0392b", background: "white", borderRadius: 3, cursor: "pointer" }}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}