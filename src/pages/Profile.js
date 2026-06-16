import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import axios from "axios";

export default function Profile() {
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [medicines, setMedicines] = useState([]);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    fetchPatient(uid);
    fetchMedicines(uid);
  }, []);

  const fetchPatient = async (uid) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/patients/${uid}`);
      setPatient(res.data);
    } catch (err) {
      console.log("No patient data");
    }
  };

  const fetchMedicines = async (uid) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/medicines/${uid}`);
      setMedicines(res.data);
    } catch (err) {
      console.log("No medicines");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const user = auth.currentUser;
  const initials = user?.displayName?.split(" ").map(n => n[0]).join("") || "P";

  return (
    <div style={styles.page}>

      <div style={styles.topbar}>
        <div style={styles.title}>Profile</div>
        <button style={styles.editBtn} onClick={() => navigate("/register")}>✏️ Edit</button>
      </div>

      <div style={styles.content}>

        <div style={styles.profileHero}>
          <div style={styles.avatarCircle}>{initials}</div>
          <div style={styles.profileName}>
            {patient ? `${patient.firstName} ${patient.lastName}` : user?.displayName || "Patient"}
          </div>
          <div style={styles.profileSub}>{user?.email}</div>
          {patient && (
            <div style={styles.tagRow}>
              <div style={{...styles.tag, background:"#501313", color:"#e24b4a"}}>{patient.bloodGroup}</div>
              <div style={{...styles.tag, background:"#085041", color:"#5dcaa5"}}>{patient.gender}</div>
            </div>
          )}
        </div>

        {patient && (
          <>
            <div style={styles.sectionLabel}>Personal info</div>
            <div style={styles.infoCard}>
              {[
                { label:"Phone", val: patient.phone },
                { label:"Email", val: patient.email || user?.email },
                { label:"Address", val: patient.address },
                { label:"Date of birth", val: patient.dob },
              ].map(item => (
                <div key={item.label} style={styles.infoRow}>
                  <div style={styles.infoLabel}>{item.label}</div>
                  <div style={styles.infoVal}>{item.val || "—"}</div>
                </div>
              ))}
            </div>

            <div style={styles.sectionLabel}>Medical info</div>
            <div style={styles.infoCard}>
              <div style={styles.infoRow}>
                <div style={styles.infoLabel}>Allergies</div>
                <div style={styles.infoVal}>{patient.allergies || "None"}</div>
              </div>
              <div style={styles.infoRow}>
                <div style={styles.infoLabel}>Conditions</div>
                <div style={styles.infoVal}>{patient.conditions || "None"}</div>
              </div>
            </div>
          </>
        )}

        <div style={styles.sectionLabel}>Medicine summary</div>
        <div style={styles.summaryGrid}>
          <div style={styles.sumCard}>
            <div style={styles.sumVal}>{medicines.length}</div>
            <div style={styles.sumLabel}>Active medicines</div>
          </div>
          <div style={styles.sumCard}>
            <div style={{...styles.sumVal, color:"#5dcaa5"}}>
              {medicines.filter(m => m.status === "taken").length}
            </div>
            <div style={styles.sumLabel}>Taken today</div>
          </div>
          <div style={styles.sumCard}>
            <div style={{...styles.sumVal, color:"#e24b4a"}}>
              {medicines.filter(m => m.status === "missed").length}
            </div>
            <div style={styles.sumLabel}>Missed</div>
          </div>
          <div style={styles.sumCard}>
            <div style={{...styles.sumVal, color:"#e85d1a"}}>
              {medicines.filter(m => m.refillAlert).length}
            </div>
            <div style={styles.sumLabel}>Refill alerts</div>
          </div>
        </div>

        {patient?.emergencyName && (
          <>
            <div style={styles.sectionLabel}>Emergency contact</div>
            <div style={styles.emergencyCard}>
              <div style={styles.emAvatar}>👤</div>
              <div style={styles.emInfo}>
                <div style={styles.emName}>{patient.emergencyName} ({patient.emergencyRelation})</div>
                <div style={styles.emPhone}>{patient.emergencyPhone}</div>
              </div>
              <a href={`tel:${patient.emergencyPhone}`} style={styles.callBtn}>📞</a>
            </div>
          </>
        )}

        <div style={styles.sectionLabel}>Settings</div>
        <div style={styles.menuCard}>
          {[
            { icon:"🔔", label:"Notification preferences" },
            { icon:"🔒", label:"Privacy & security" },
            { icon:"❓", label:"Help & support" },
            { icon:"ℹ️", label:"About MediCare" },
          ].map(item => (
            <div key={item.label} style={styles.menuRow}>
              <span style={styles.menuIcon}>{item.icon}</span>
              <div style={styles.menuText}>{item.label}</div>
              <span style={styles.menuArrow}>›</span>
            </div>
          ))}
        </div>

        <button style={styles.logoutBtn} onClick={handleLogout}>
          🚪 Log out
        </button>

      </div>

      <div style={styles.bottomNav}>
        <div style={styles.navItem} onClick={() => navigate("/dashboard")}>🏠<div style={styles.navLabel}>Home</div></div>
        <div style={styles.navItem} onClick={() => navigate("/history")}>📅<div style={styles.navLabel}>History</div></div>
        <div style={styles.fab} onClick={() => navigate("/add-medicine")}>+</div>
        <div style={styles.navItem} onClick={() => navigate("/reminders")}>⏰<div style={styles.navLabel}>Reminders</div></div>
        <div style={{...styles.navItem, color:"#e85d1a"}}>👤<div style={styles.navLabel}>Profile</div></div>
      </div>

    </div>
  );
}

const styles = {
  page: { minHeight:"100vh", background:"#1a2318", fontFamily:"sans-serif", paddingBottom:"90px" },
  topbar: { background:"#222d1f", borderBottom:"0.5px solid #2e3d2a", padding:"1.25rem", display:"flex", alignItems:"center", justifyContent:"space-between" },
  title: { fontSize:"18px", fontWeight:"500", color:"#e8f0e4" },
  editBtn: { background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"8px", padding:"6px 12px", color:"#e85d1a", fontSize:"13px", cursor:"pointer" },
  content: { padding:"1.25rem" },
  profileHero: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"16px", padding:"1.5rem", display:"flex", flexDirection:"column", alignItems:"center", gap:"8px", marginBottom:"1.25rem", textAlign:"center" },
  avatarCircle: { width:"72px", height:"72px", borderRadius:"50%", background:"#e85d1a", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"26px", fontWeight:"500", color:"#fff" },
  profileName: { fontSize:"18px", fontWeight:"500", color:"#e8f0e4" },
  profileSub: { fontSize:"13px", color:"#7a9470" },
  tagRow: { display:"flex", gap:"8px", marginTop:"4px" },
  tag: { fontSize:"11px", padding:"4px 10px", borderRadius:"6px", fontWeight:"500" },
  sectionLabel: { fontSize:"11px", color:"#e85d1a", letterSpacing:"0.8px", textTransform:"uppercase", marginBottom:"0.75rem", marginTop:"1.25rem" },
  infoCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"14px", overflow:"hidden", marginBottom:"0.5rem" },
  infoRow: { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"0.9rem 1.1rem", borderBottom:"0.5px solid #2e3d2a" },
  infoLabel: { fontSize:"12px", color:"#7a9470" },
  infoVal: { fontSize:"14px", color:"#e8f0e4" },
  summaryGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"8px", marginBottom:"0.5rem" },
  sumCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"12px", padding:"0.9rem", textAlign:"center" },
  sumVal: { fontSize:"22px", fontWeight:"500", color:"#e8f0e4" },
  sumLabel: { fontSize:"11px", color:"#7a9470", marginTop:"3px" },
  emergencyCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"14px", padding:"1rem", display:"flex", alignItems:"center", gap:"12px", marginBottom:"0.5rem" },
  emAvatar: { width:"44px", height:"44px", borderRadius:"50%", background:"#3d2510", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"20px" },
  emInfo: { flex:1 },
  emName: { fontSize:"14px", fontWeight:"500", color:"#e8f0e4" },
  emPhone: { fontSize:"12px", color:"#7a9470", marginTop:"2px" },
  callBtn: { width:"36px", height:"36px", borderRadius:"10px", background:"#085041", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"16px", textDecoration:"none" },
  menuCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"14px", overflow:"hidden", marginBottom:"1rem" },
  menuRow: { display:"flex", alignItems:"center", padding:"0.9rem 1.1rem", borderBottom:"0.5px solid #2e3d2a", cursor:"pointer" },
  menuIcon: { fontSize:"16px", marginRight:"12px" },
  menuText: { flex:1, fontSize:"14px", color:"#e8f0e4" },
  menuArrow: { color:"#4a6045", fontSize:"20px" },
  logoutBtn: { width:"100%", background:"#501313", border:"0.5px solid #e24b4a44", borderRadius:"10px", padding:"13px", fontSize:"15px", color:"#e24b4a", cursor:"pointer" },
  bottomNav: { position:"fixed", bottom:0, left:0, right:0, background:"#222d1f", borderTop:"0.5px solid #2e3d2a", display:"flex", alignItems:"center", justifyContent:"space-around", padding:"12px 0 16px", zIndex:10 },
  navItem: { display:"flex", flexDirection:"column", alignItems:"center", gap:"4px", cursor:"pointer", color:"#4a6045", fontSize:"20px" },
  navLabel: { fontSize:"10px" },
  fab: { width:"48px", height:"48px", borderRadius:"14px", background:"#e85d1a", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:"22px", cursor:"pointer", marginTop:"-20px" }
};