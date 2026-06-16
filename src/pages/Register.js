import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { auth } from "../firebase";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "", lastName: "", dob: "", bloodGroup: "",
    gender: "Female", phone: "", email: "", address: "",
    allergies: "", conditions: "", emergencyName: "",
    emergencyRelation: "", emergencyPhone: ""
  });
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    try {
      const user = auth.currentUser;
      await axios.post("http://localhost:5000/api/patients/register", {
        ...form, uid: user?.uid, email: user?.email || form.email
      });
      navigate("/dashboard");
    } catch (err) {
      setError("Registration failed. Please try again.");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>

        <div style={styles.topRow}>
          <div style={styles.backBtn} onClick={() => navigate("/login")}>←</div>
          <div style={styles.title}>Patient Registration</div>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <div style={styles.sectionLabel}>Personal details</div>

        <div style={styles.row2}>
          <div>
            <label style={styles.label}>First name</label>
            <input style={styles.input} name="firstName" placeholder="Priya" value={form.firstName} onChange={handleChange} />
          </div>
          <div>
            <label style={styles.label}>Last name</label>
            <input style={styles.input} name="lastName" placeholder="Sharma" value={form.lastName} onChange={handleChange} />
          </div>
        </div>

        <div style={styles.row2}>
          <div>
            <label style={styles.label}>Date of birth</label>
            <input style={styles.input} type="date" name="dob" value={form.dob} onChange={handleChange} />
          </div>
          <div>
            <label style={styles.label}>Blood group</label>
            <select style={styles.input} name="bloodGroup" value={form.bloodGroup} onChange={handleChange}>
              <option value="">Select</option>
              {["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Gender</label>
          <div style={styles.genderRow}>
            {["Male","Female","Other"].map(g => (
              <button key={g} style={form.gender === g ? styles.genderActive : styles.genderBtn}
                onClick={() => setForm({...form, gender: g})}>{g}</button>
            ))}
          </div>
        </div>

        <div style={styles.sectionLabel}>Contact info</div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Phone number</label>
          <input style={styles.input} name="phone" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Email</label>
          <input style={styles.input} name="email" placeholder="yourname@gmail.com" value={form.email} onChange={handleChange} />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Address</label>
          <input style={styles.input} name="address" placeholder="City, State" value={form.address} onChange={handleChange} />
        </div>

        <div style={styles.sectionLabel}>Medical info</div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Known allergies</label>
          <input style={styles.input} name="allergies" placeholder="e.g. Penicillin (or none)" value={form.allergies} onChange={handleChange} />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Existing conditions</label>
          <input style={styles.input} name="conditions" placeholder="e.g. Diabetes (or none)" value={form.conditions} onChange={handleChange} />
        </div>

        <div style={styles.sectionLabel}>Emergency contact</div>

        <div style={styles.emergencyBox}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Contact name</label>
            <input style={styles.input} name="emergencyName" placeholder="Full name" value={form.emergencyName} onChange={handleChange} />
          </div>
          <div style={styles.row2}>
            <div>
              <label style={styles.label}>Relationship</label>
              <select style={styles.input} name="emergencyRelation" value={form.emergencyRelation} onChange={handleChange}>
                <option value="">Select</option>
                {["Parent","Spouse","Sibling","Friend","Other"].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label style={styles.label}>Phone</label>
              <input style={styles.input} name="emergencyPhone" placeholder="+91 xxxxx" value={form.emergencyPhone} onChange={handleChange} />
            </div>
          </div>
        </div>

        <button style={styles.btnPrimary} onClick={handleSubmit}>
          Complete Registration →
        </button>

      </div>
    </div>
  );
}

const styles = {
  page: { minHeight:"100vh", background:"#1a2318", display:"flex", justifyContent:"center", fontFamily:"sans-serif", padding:"2rem 1rem" },
  card: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"20px", width:"100%", maxWidth:"480px", padding:"2rem" },
  topRow: { display:"flex", alignItems:"center", gap:"12px", marginBottom:"1.5rem" },
  backBtn: { width:"34px", height:"34px", borderRadius:"9px", background:"#1a2318", border:"0.5px solid #2e3d2a", display:"flex", alignItems:"center", justifyContent:"center", color:"#7a9470", cursor:"pointer", fontSize:"16px" },
  title: { fontSize:"18px", fontWeight:"500", color:"#e8f0e4" },
  sectionLabel: { fontSize:"11px", color:"#e85d1a", letterSpacing:"0.8px", textTransform:"uppercase", marginBottom:"0.75rem", marginTop:"1.25rem" },
  formGroup: { marginBottom:"0.85rem" },
  label: { fontSize:"12px", color:"#7a9470", marginBottom:"5px", display:"block" },
  input: { width:"100%", background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"10px", padding:"10px 13px", fontSize:"14px", color:"#e8f0e4", outline:"none", boxSizing:"border-box", fontFamily:"sans-serif" },
  row2: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px", marginBottom:"0.85rem" },
  genderRow: { display:"flex", gap:"8px" },
  genderBtn: { flex:1, padding:"9px", borderRadius:"10px", background:"#1a2318", border:"0.5px solid #2e3d2a", color:"#7a9470", fontSize:"13px", cursor:"pointer" },
  genderActive: { flex:1, padding:"9px", borderRadius:"10px", background:"#e85d1a", border:"0.5px solid #e85d1a", color:"#fff", fontSize:"13px", cursor:"pointer" },
  emergencyBox: { background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"12px", padding:"1rem" },
  btnPrimary: { width:"100%", background:"#e85d1a", color:"#fff", border:"none", borderRadius:"10px", padding:"13px", fontSize:"15px", fontWeight:"500", cursor:"pointer", marginTop:"1.5rem" },
  error: { color:"#e24b4a", fontSize:"13px", marginBottom:"1rem" }
};