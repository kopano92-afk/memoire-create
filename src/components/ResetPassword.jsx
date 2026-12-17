import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { confirmPasswordReset } from "firebase/auth";
import { auth } from "../firebase/config"; // Make sure this path points to your config file

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [newPassword, setNewPassword] = useState("");
  const [oobCode, setOobCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Grab the secret code from the URL as soon as the page loads
  useEffect(() => {
    const code = searchParams.get("oobCode");
    if (code) {
      setOobCode(code);
    } else {
      setError("Invalid or missing reset link. Please request a new password reset.");
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!oobCode) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      // Send the new password and the secret code back to Firebase
      await confirmPasswordReset(auth, oobCode, newPassword);
      setMessage("Your password has been successfully reset!");
      
      // Send them to the login page after 3 seconds
      setTimeout(() => {
        navigate("/login"); 
      }, 3000);
      
    } catch (err) {
      console.error(err);
      setError("Failed to reset password. Your link may have expired. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.header}>Mémoire Create</h2>
        <h3 style={styles.subHeader}>Set a new password</h3>
        
        {message && <div style={styles.successBox}>{message}</div>}
        {error && <div style={styles.errorBox}>{error}</div>}

        {!message && oobCode && (
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                style={styles.input}
                placeholder="Enter your new password"
                minLength="6"
              />
            </div>
            
            <button 
              type="submit" 
              style={loading ? styles.buttonDisabled : styles.button}
              disabled={loading}
            >
              {loading ? "Updating..." : "Reset Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// Clean, modern inline styles for a premium look
const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    backgroundColor: "#f9fafb",
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
  },
  card: {
    backgroundColor: "#ffffff",
    padding: "40px",
    borderRadius: "12px",
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    width: "100%",
    maxWidth: "400px",
    textAlign: "center",
  },
  header: {
    margin: "0 0 10px 0",
    fontSize: "24px",
    fontWeight: "700",
    letterSpacing: "-0.5px",
    color: "#111827",
  },
  subHeader: {
    margin: "0 0 24px 0",
    fontSize: "14px",
    fontWeight: "400",
    color: "#6b7280",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    textAlign: "left",
    gap: "6px",
  },
  label: {
    fontSize: "13px",
    fontWeight: "500",
    color: "#374151",
  },
  input: {
    padding: "10px 14px",
    fontSize: "14px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    outline: "none",
    transition: "border-color 0.2s",
  },
  button: {
    backgroundColor: "#111827",
    color: "#ffffff",
    border: "none",
    padding: "12px",
    fontSize: "14px",
    fontWeight: "500",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "background-color 0.2s",
    marginTop: "8px",
  },
  buttonDisabled: {
    backgroundColor: "#9ca3af",
    color: "#ffffff",
    border: "none",
    padding: "12px",
    fontSize: "14px",
    fontWeight: "500",
    borderRadius: "8px",
    cursor: "not-allowed",
    marginTop: "8px",
  },
  errorBox: {
    backgroundColor: "#fef2f2",
    color: "#991b1b",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "13px",
    marginBottom: "20px",
  },
  successBox: {
    backgroundColor: "#f0fdf4",
    color: "#166534",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "13px",
    marginBottom: "20px",
  }
};

export default ResetPassword;