import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import axios from "axios";

export default function Dashboard() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const currentUser = auth.currentUser;
    setUser(currentUser);
    fetchMedicines(currentUser?.uid);
  }, []);

  const fetchMedicines = async (uid) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/medicines/${uid}`);
      setMedicines(res.data);
    } catch (err) {
      console.log("No medicines yet");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const handleMarkTaken = async (id) => {
    try {
      await axios.put(`http://localhost:5000/api/medicines/taken/${id}`);
      fetchMedicines(user?.uid);
    } catch (err) {
      console.log(err);
    }
  };
  const handleDelete = async (id) => {
  try {
    await axios.delete(`http://localhost:5000/api/medicines/delete/${id}`);
    fetchMedicines(user?.uid);
  } catch (err) {
    console.log(err);
  }
};

  return (
    <div style={styles.page}>

      <div style={styles.topbar}>
        <div>
          <div style={styles.greetSub}>Good morning 👋</div>
          <div style={styles.greetName}>{user?.displayName || "Patient"}</div>
        </div>
        <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
      </div>

      <div style={styles.content}>

        <div style={styles.nextCard}>
          <div>
            <div style={styles.nextLabel}>Next medicine</div>
            <div style={styles.nextName}>
              {medicines.length > 0 ? medicines[0].name : "No medicines added"}
            </div>
            <div style={styles.nextSub}>
              {medicines.length > 0 ? medicines[0].dosage : "Add your first medicine below"}
            </div>
          </div>
          <div style={styles.timeBadge}>
            {medicines.length > 0 ? medicines[0].times?.[0] : "--:--"}
          </div>
        </div>

        <div style={styles.statRow}>
          <div style={styles.statCard}>
            <div style={{...styles.statVal, color:"#5dcaa5"}}>
              {medicines.filter(m => m.status === "taken").length}
            </div>
            <div style={styles.statLabel}>Taken</div>
          </div>
          <div style={styles.statCard}>
            <div style={{...styles.statVal, color:"#e24b4a"}}>
              {medicines.filter(m => m.status === "missed").length}
            </div>
            <div style={styles.statLabel}>Missed</div>
          </div>
          <div style={styles.statCard}>
            <div style={{...styles.statVal, color:"#e85d1a"}}>
              {medicines.filter(m => m.status === "upcoming").length}
            </div>
            <div style={styles.statLabel}>Upcoming</div>
          </div>
        </div>

        <div style={styles.sectionHeader}>
          <div style={styles.sectionTitle}>Today's medicines</div>
          <div style={styles.addBtn} onClick={() => navigate("/add-medicine")}>+ Add</div>
        </div>

        {medicines.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>💊</div>
            <div style={styles.emptyText}>No medicines added yet</div>
            <button style={styles.btnPrimary} onClick={() => navigate("/add-medicine")}>
              Add Medicine
            </button>
          </div>
        ) : (
          medicines.map(med => (
            <div key={med._id} style={{
              ...styles.medCard,
              borderLeft: `3px solid ${med.status === "taken" ? "#5dcaa5" : med.status === "missed" ? "#e24b4a" : "#e85d1a"}`
            }}>
              <div style={styles.medIcon}>💊</div>
              <div style={styles.medInfo}>
                <div style={styles.medName}>{med.name}</div>
                <div style={styles.medSub}>{med.dosage} · {med.whenToTake}</div>
              </div>
              <div style={styles.medRight}>
                <div style={styles.medTime}>{med.times?.[0]}</div>
                {med.status !== "taken" && (
                    <button style={styles.checkBtn} onClick={() => handleMarkTaken(med._id)}>✓</button>
                )}
                {med.status === "taken" && (
                  <div style={styles.takenBadge}>Taken</div>
                )}
                <button style={styles.deleteBtn} onClick={() => handleDelete(med._id)}>✕</button>
            </div>
            </div>
          ))
        )}

      </div>

      <div style={styles.bottomNav}>
        <div style={{...styles.navItem, color:"#e85d1a"}}>🏠<div style={styles.navLabel}>Home</div></div>
        <div style={styles.navItem} onClick={() => navigate("/history")}>📅<div style={styles.navLabel}>History</div></div>
        <div style={styles.fab} onClick={() => navigate("/add-medicine")}>+</div>
        <div style={styles.navItem} onClick={() => navigate("/reminders")}>⏰<div style={styles.navLabel}>Reminders</div></div>
        <div style={styles.navItem} onClick={() => navigate("/profile")}>👤<div style={styles.navLabel}>Profile</div></div>
      </div>

    </div>
  );
}

const styles = {
  page: { minHeight:"100vh", background:"#1a2318", fontFamily:"sans-serif", paddingBottom:"80px" },
  topbar: { background:"#222d1f", borderBottom:"0.5px solid #2e3d2a", padding:"1.25rem", display:"flex", alignItems:"center", justifyContent:"space-between" },
  greetSub: { fontSize:"12px", color:"#7a9470" },
  greetName: { fontSize:"18px", fontWeight:"500", color:"#e8f0e4", marginTop:"2px" },
  logoutBtn: { background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"8px", padding:"6px 12px", color:"#e85d1a", fontSize:"13px", cursor:"pointer" },
  content: { padding:"1.25rem" },
  nextCard: { background:"#e85d1a", borderRadius:"16px", padding:"1.25rem", marginBottom:"1.25rem", display:"flex", alignItems:"center", justifyContent:"space-between" },
  nextLabel: { fontSize:"11px", color:"rgba(255,255,255,0.7)", marginBottom:"4px" },
  nextName: { fontSize:"18px", fontWeight:"500", color:"#fff" },
  nextSub: { fontSize:"12px", color:"rgba(255,255,255,0.75)", marginTop:"3px" },
  timeBadge: { background:"rgba(0,0,0,0.2)", borderRadius:"10px", padding:"8px 14px", color:"#fff", fontSize:"15px", fontWeight:"500" },
  statRow: { display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"8px", marginBottom:"1.25rem" },
  statCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"12px", padding:"0.85rem", textAlign:"center" },
  statVal: { fontSize:"20px", fontWeight:"500" },
  statLabel: { fontSize:"11px", color:"#7a9470", marginTop:"3px" },
  sectionHeader: { display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"0.85rem" },
  sectionTitle: { fontSize:"15px", fontWeight:"500", color:"#e8f0e4" },
  addBtn: { fontSize:"13px", color:"#e85d1a", cursor:"pointer" },
  emptyState: { textAlign:"center", padding:"3rem 1rem" },
  emptyIcon: { fontSize:"48px", marginBottom:"1rem" },
  emptyText: { color:"#7a9470", fontSize:"14px", marginBottom:"1.5rem" },
  btnPrimary: { background:"#e85d1a", color:"#fff", border:"none", borderRadius:"10px", padding:"12px 24px", fontSize:"15px", cursor:"pointer" },
  medCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"14px", padding:"1rem", marginBottom:"10px", display:"flex", alignItems:"center", gap:"12px" },
  medIcon: { fontSize:"20px", flexShrink:0 },
  medInfo: { flex:1 },
  medName: { fontSize:"14px", fontWeight:"500", color:"#e8f0e4" },
  medSub: { fontSize:"12px", color:"#7a9470", marginTop:"2px" },
  medRight: { display:"flex", flexDirection:"column", alignItems:"flex-end", gap:"6px" },
  medTime: { fontSize:"13px", color:"#e8f0e4", fontWeight:"500" },
  checkBtn: { background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"8px", width:"28px", height:"28px", color:"#7a9470", cursor:"pointer", fontSize:"14px" },
  takenBadge: { background:"#085041", color:"#5dcaa5", fontSize:"10px", padding:"3px 8px", borderRadius:"6px" },
  deleteBtn: { background:"transparent", border:"0.5px solid #3d2510", borderRadius:"8px", width:"28px", height:"28px", color:"#e85d1a", cursor:"pointer", fontSize:"14px", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:"500" },
  bottomNav: { position:"fixed", bottom:0, left:0, right:0, background:"#222d1f", borderTop:"0.5px solid #2e3d2a", display:"flex", alignItems:"center", justifyContent:"space-around", padding:"12px 0 16px", zIndex:10 },
  navItem: { display:"flex", flexDirection:"column", alignItems:"center", gap:"4px", cursor:"pointer", color:"#4a6045", fontSize:"20px" },
  navLabel: { fontSize:"10px" },
  fab: { width:"48px", height:"48px",borderRadius:"14px", background:"#e85d1a", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:"22px", cursor:"pointer", marginTop:"-20px" }
};