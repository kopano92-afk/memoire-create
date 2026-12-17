import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, deleteDoc, doc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../../firebase/config";
import AdminNavBar from "../../components/AdminNavBar";
import { Trash2 } from "lucide-react";

export default function AdminGallery() {
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchGallery();
  }, []);

  const fetchGallery = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "printed_gallery"));
      const items = [];
      snap.forEach(d => items.push({ id: d.id, ...d.data() }));
      items.sort((a, b) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
      setGallery(items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !title) return;
    setUploading(true);

    try {
      const storageRef = ref(storage, `printed-gallery/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);

      await addDoc(collection(db, "printed_gallery"), {
        imageUrl: url,
        title,
        subtitle,
        createdAt: serverTimestamp()
      });

      setFile(null);
      setTitle("");
      setSubtitle("");
      document.getElementById("gallery-file-input").value = "";
      fetchGallery();
    } catch (err) {
      console.error(err);
      alert("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this image from the public gallery?")) return;
    try {
      await deleteDoc(doc(db, "printed_gallery", id));
      setGallery(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ background: "#faf8f5", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", paddingBottom: 80 }}>
      <AdminNavBar />
      
      <div style={{ padding: "16px 48px", background: "white", borderBottom: "1px solid #d6cfc7", position: "sticky", top: 65, zIndex: 99 }}>
        <h2 style={{ fontSize: 18, margin: 0, fontWeight: 600, color: "#1a1714" }}>Manage Printed Gallery</h2>
        <p style={{ fontSize: 13, color: "#8a8178", margin: "4px 0 0 0" }}>Upload photos of physical magazines to display on the public gallery page.</p>
      </div>

      <div style={{ maxWidth: 1200, margin: "40px auto", padding: "0 48px", display: "flex", gap: 40, alignItems: "flex-start" }}>
        
        {/* UPLOAD FORM (Sticky Sidebar) */}
        <div style={{ width: 340, flexShrink: 0, background: "white", padding: 32, borderRadius: 8, border: "1px solid #d6cfc7", position: "sticky", top: 180, boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: "0 0 24px 0", color: "#1a1714" }}>Post New Product</h3>
          <form onSubmit={handleUpload} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#8a8178", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8, display: "block" }}>Select Photo</label>
              <input id="gallery-file-input" type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} style={{ width: "100%", fontSize: 13, padding: "8px 0" }} required />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#8a8178", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8, display: "block" }}>Title (e.g. Wedding Edition)</label>
              <input value={title} onChange={e => setTitle(e.target.value)} style={{ width: "100%", padding: 12, border: "1px solid #d6cfc7", borderRadius: 4, fontFamily: "'DM Sans'", fontSize: 14 }} required />
            </div>
            <div>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#8a8178", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8, display: "block" }}>Subtitle / Detail (Optional)</label>
              <input value={subtitle} onChange={e => setSubtitle(e.target.value)} placeholder="e.g. 24 pages, Matte finish" style={{ width: "100%", padding: 12, border: "1px solid #d6cfc7", borderRadius: 4, fontFamily: "'DM Sans'", fontSize: 14 }} />
            </div>
            <button type="submit" disabled={uploading} style={{ padding: 14, background: "#1a1714", color: "white", border: "none", borderRadius: 4, fontWeight: 600, cursor: uploading ? "not-allowed" : "pointer", fontSize: 14, marginTop: 8 }}>
              {uploading ? "Uploading..." : "Publish to Gallery"}
            </button>
          </form>
        </div>

        {/* GALLERY GRID */}
        <div style={{ flex: 1 }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, margin: "0 0 24px 0", color: "#1a1714" }}>Live Gallery</h3>
          {loading ? <p style={{ color: "#8a8178", fontSize: 15 }}>Loading gallery...</p> : gallery.length === 0 ? <p style={{ color: "#8a8178", fontSize: 15 }}>No items in the gallery yet.</p> : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 28 }}>
              {gallery.map(item => (
                <div key={item.id} style={{ background: "white", border: "1px solid #d6cfc7", borderRadius: 4, overflow: "hidden", position: "relative", display: "flex", flexDirection: "column", transition: "transform 0.2s, box-shadow 0.2s", cursor: "pointer", boxShadow: "0 10px 30px rgba(0,0,0,0.02)" }}
                     onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 20px 48px rgba(26,23,20,0.08)"; }}
                     onMouseLeave={(e) => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 10px 30px rgba(0,0,0,0.02)"; }}
                >
                  <button onClick={() => handleDelete(item.id)} style={{ position: "absolute", top: 16, right: 16, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", border: "1px solid rgba(255,255,255,0.3)", color: "white", width: 34, height: 34, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", zIndex: 10, transition: "all 0.2s" }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(192, 57, 43, 0.8)"; e.currentTarget.style.borderColor = "#c0392b"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(0,0,0,0.4)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)"; }}
                  >
                    <Trash2 size={16} />
                  </button>
                  <div style={{ width: "100%", aspectRatio: "3/4", position: "relative", overflow: "hidden", background: "#f2ede7" }}>
                    <img src={item.imageUrl} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div style={{ padding: 20, display: "flex", flexDirection: "column", flex: 1, borderTop: "1px solid #d6cfc7" }}>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 600, color: "#1a1714", marginBottom: 6 }}>{item.title}</div>
                    <div style={{ fontSize: 13, color: "#8a8178", lineHeight: 1.5 }}>{item.subtitle || "No description"}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}