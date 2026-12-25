import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { confirmPasswordReset } from "firebase/auth";
import { auth } from "../firebase/config";
import { AuthPage, Field, Problem } from "../pages/Auth";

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
      setError("This link is not complete. Ask for a new one from the sign in page.");
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!oobCode) return;
    if (newPassword.length < 8) { setError("Use at least 8 characters."); return; }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      // Send the new password and the secret code back to Firebase
      await confirmPasswordReset(auth, oobCode, newPassword);
      setMessage("Your password has been successfully reset!");
      
      // Send them to the login page after 3 seconds
      setTimeout(() => {
        navigate("/auth"); 
      }, 3000);
      
    } catch (err) {
      console.error(err);
      setError("That did not work. The link may be too old, so ask for a new one.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPage title={message ? "All set" : "Set a new password"} lead={message ? "Your new password works. Taking you to sign in." : undefined} onSubmit={handleSubmit}>
      {!message && oobCode && (
        <>
          <Field label="New password" type="password" autoComplete="new-password" hint="At least 8 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          <Problem>{error}</Problem>
          <button className="mc-btn wide" disabled={loading}>{loading ? "Saving..." : "Save my password"}</button>
        </>
      )}
      {!oobCode && (
        <>
          <Problem>{error}</Problem>
          <button type="button" className="mc-btn wide" onClick={() => navigate("/auth")}>Go to sign in</button>
        </>
      )}
    </AuthPage>
  );
};

export default ResetPassword;
