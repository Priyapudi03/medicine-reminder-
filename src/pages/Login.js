import React, { useState } from "react";
import { signInWithGoogle, setUpRecaptcha } from "../firebase";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [tab, setTab] = useState("google");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmObj, setConfirmObj] = useState(null);
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSendOtp = async () => {
    try {
      const confirm = await setUpRecaptcha(phone);
      setConfirmObj(confirm);
      setOtpSent(true);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleVerifyOtp = async () => {
    try {
      await confirmObj.confirm(otp);
      navigate("/dashboard");
    } catch (err) {
      setError("Invalid OTP. Please try again.");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logoRow}>
          <div style={styles.logoIcon}>💊</div>
          <div style={styles.logoText}>Medi<span style={{color:"#e85d1a"}}>Care</span></div>
        </div>

        <div style={styles.heading}>Welcome back</div>
        <div style={styles.subtext}>Sign in to manage your medicines</div>

        <div style={styles.tabRow}>
          <button style={tab === "google" ? styles.tabActive : styles.tab} onClick={() => setTab("google")}>Google</button>
          <button style={tab === "phone" ? styles.tabActive : styles.tab} onClick={() => setTab("phone")}>Phone / OTP</button>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {tab === "google" && (
          <div>
            <button style={styles.btnGoogle} onClick={handleGoogleLogin}>
              🔵 Sign in with Google
            </button>
          </div>
        )}

        {tab === "phone" && (
          <div>
            <div id="recaptcha-container"></div>
            <label style={styles.label}>Phone number</label>
            <input
              style={styles.input}
              type="tel"
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            {!otpSent ? (
              <button style={styles.btnPrimary} onClick={handleSendOtp}>Send OTP</button>
            ) : (
              <div>
                <label style={styles.label}>Enter OTP</label>
                <input
                  style={styles.input}
                  type="number"
                  placeholder="6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <button style={styles.btnPrimary} onClick={handleVerifyOtp}>Verify & Sign in</button>
              </div>
            )}
          </div>
        )}

        <div style={styles.footer}>
          New patient? <span style={styles.link} onClick={() => navigate("/register")}>Create account →</span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight:"100vh", background:"#1a2318", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"sans-serif", padding:"1rem" },
  card: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"20px", width:"100%", maxWidth:"420px", padding:"2rem" },
  logoRow: { display:"flex", alignItems:"center", gap:"10px", marginBottom:"1.5rem" },
  logoIcon: { fontSize:"24px" },
  logoText: { fontSize:"20px", fontWeight:"600", color:"#e8f0e4" },
  heading: { fontSize:"22px", fontWeight:"500", color:"#e8f0e4", marginBottom:"6px" },
  subtext: { fontSize:"14px", color:"#7a9470", marginBottom:"1.5rem" },
  tabRow: { display:"flex", background:"#1a2318", borderRadius:"10px", padding:"4px", marginBottom:"1.5rem" },
  tab: { flex:1, padding:"8px", fontSize:"13px", color:"#7a9470", borderRadius:"8px", cursor:"pointer", border:"none", background:"transparent" },
  tabActive: { flex:1, padding:"8px", fontSize:"13px", color:"#fff", borderRadius:"8px", cursor:"pointer", border:"none", background:"#e85d1a", fontWeight:"500" },
  label: { fontSize:"12px", color:"#7a9470", marginBottom:"5px", display:"block" },
  input: { width:"100%", background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"10px", padding:"10px 13px", fontSize:"14px", color:"#e8f0e4", outline:"none", marginBottom:"1rem", boxSizing:"border-box" },
  btnPrimary: { width:"100%", background:"#e85d1a", color:"#fff", border:"none", borderRadius:"10px", padding:"12px", fontSize:"15px", fontWeight:"500", cursor:"pointer", marginBottom:"1rem" },
  btnGoogle: { width:"100%", background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"10px", padding:"12px", fontSize:"14px", color:"#e8f0e4", cursor:"pointer", marginBottom:"1rem" },
  error: { color:"#e24b4a", fontSize:"13px", marginBottom:"1rem" },
  footer: { textAlign:"center", fontSize:"13px", color:"#7a9470", marginTop:"1rem" },
  link: { color:"#e85d1a", cursor:"pointer" }
};