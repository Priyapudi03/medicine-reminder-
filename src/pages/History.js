import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import axios from "axios";

export default function History() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const uid = auth.currentUser?.uid;
      const res = await axios.get(`http://localhost:5000/api/medicines/${uid}`);
      setMedicines(res.data);
    } catch (err) {
      console.log("Error fetching medicines");
    }
  };

  const filtered = medicines.filter(m => {
    if (filter === "all") return true;
    return m.status === filter;
  });

  const taken = medicines.filter(m => m.status === "taken").length;
  const missed = medicines.filter(m => m.status === "missed").length;
  const total = medicines.length;
  const adherence = total > 0 ? Math.round((taken / total) * 100) : 0;

  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const today = new Date().getDay();

  return (
    <div style={styles.page}>

      <div style={styles.topbar}>
        <div style={styles.backBtn} onClick={() => navigate("/dashboard")}>←</div>
        <div style={styles.title}>Medicine History</div>
      </div>

      <div style={styles.content}>

        <div style={styles.calendarStrip}>
          {days.map((d, i) => (
            <div key={d} style={i === today ? styles.dayChipActive : styles.dayChip}>
              <div style={styles.dayName}>{d}</div>
              <div style={styles.dayNum}>{new Date(Date.now() - (today - i) * 86400000).getDate()}</div>
            </div>
          ))}
        </div>

        <div style={styles.statRow}>
          <div style={styles.statCard}>
            <div style={{...styles.statVal, color:"#5dcaa5"}}>{taken}</div>
            <div style={styles.statLabel}>Taken</div>
          </div>
          <div style={styles.statCard}>
            <div style={{...styles.statVal, color:"#e24b4a"}}>{missed}</div>
            <div style={styles.statLabel}>Missed</div>
          </div>
          <div style={styles.statCard}>
            <div style={{...styles.statVal, color:"#e85d1a"}}>{adherence}%</div>
            <div style={styles.statLabel}>Adherence</div>
          </div>
        </div>

        <div style={styles.progressCard}>
          <div style={styles.pbHeader}>
            <div style={styles.pbTitle}>Today's adherence</div>
            <div style={styles.pbPct}>{adherence}%</div>
          </div>
          <div style={styles.pbTrack}>
            <div style={{...styles.pbFill, width:`${adherence}%`}}></div>
          </div>
          <div style={styles.pbSub}>{taken} of {total} medicines taken today</div>
        </div>

        <div style={styles.tabRow}>
          {["all","taken","missed","upcoming"].map(t => (
            <button key={t} style={filter === t ? styles.tabActive : styles.tab}
              onClick={() => setFilter(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={{fontSize:"48px", marginBottom:"1rem"}}>📋</div>
            <div style={{color:"#7a9470", fontSize:"14px"}}>No medicines found</div>
          </div>
        ) : (
          filtered.map(med => (
            <div key={med._id} style={{
              ...styles.histCard,
              borderLeft: `3px solid ${med.status === "taken" ? "#5dcaa5" : med.status === "missed" ? "#e24b4a" : "#e85d1a"}`
            }}>
              <div style={styles.histIcon}>💊</div>
              <div style={styles.histInfo}>
                <div style={styles.histName}>{med.name}</div>
                <div style={styles.histSub}>{med.dosage} · {med.whenToTake}</div>
              </div>
              <div style={styles.histRight}>
                <div style={styles.histTime}>{med.times?.[0]}</div>
                <div style={{
                  ...styles.badge,
                  background: med.status === "taken" ? "#085041" : med.status === "missed" ? "#501313" : "#3d2510",
                  color: med.status === "taken" ? "#5dcaa5" : med.status === "missed" ? "#e24b4a" : "#e85d1a"
                }}>{med.status}</div>
              </div>
            </div>
          ))
        )}

      </div>

      <div style={styles.bottomNav}>
        <div style={styles.navItem} onClick={() => navigate("/dashboard")}>🏠<div style={styles.navLabel}>Home</div></div>
        <div style={{...styles.navItem, color:"#e85d1a"}}>📅<div style={styles.navLabel}>History</div></div>
        <div style={styles.fab} onClick={() => navigate("/add-medicine")}>+</div>
        <div style={styles.navItem} onClick={() => navigate("/reminders")}>⏰<div style={styles.navLabel}>Reminders</div></div>
        <div style={styles.navItem} onClick={() => navigate("/profile")}>👤<div style={styles.navLabel}>Profile</div></div>
      </div>

    </div>
  );
}

const styles = {
  page: { minHeight:"100vh", background:"#1a2318", fontFamily:"sans-serif", paddingBottom:"90px" },
  topbar: { background:"#222d1f", borderBottom:"0.5px solid #2e3d2a", padding:"1.25rem", display:"flex", alignItems:"center", gap:"12px" },
  backBtn: { width:"36px", height:"36px", borderRadius:"10px", background:"#1a2318", border:"0.5px solid #2e3d2a", display:"flex", alignItems:"center", justifyContent:"center", color:"#7a9470", cursor:"pointer", fontSize:"18px" },
  title: { fontSize:"18px", fontWeight:"500", color:"#e8f0e4" },
  content: { padding:"1.25rem" },
  calendarStrip: { display:"flex", gap:"8px", overflowX:"auto", paddingBottom:"4px", marginBottom:"1.25rem" },
  dayChip: { display:"flex", flexDirection:"column", alignItems:"center", minWidth:"44px", padding:"8px 6px", borderRadius:"12px", background:"#222d1f", border:"0.5px solid #2e3d2a", cursor:"pointer" },
  dayChipActive: { display:"flex", flexDirection:"column", alignItems:"center", minWidth:"44px", padding:"8px 6px", borderRadius:"12px", background:"#e85d1a", border:"0.5px solid #e85d1a", cursor:"pointer" },
  dayName: { fontSize:"10px", color:"#7a9470", marginBottom:"4px" },
  dayNum: { fontSize:"15px", fontWeight:"500", color:"#e8f0e4" },
  statRow: { display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"8px", marginBottom:"1.25rem" },
  statCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"12px", padding:"0.85rem", textAlign:"center" },
  statVal: { fontSize:"22px", fontWeight:"500" },
  statLabel: { fontSize:"11px", color:"#7a9470", marginTop:"3px" },
  progressCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"14px", padding:"1rem", marginBottom:"1.25rem" },
  pbHeader: { display:"flex", justifyContent:"space-between", marginBottom:"10px" },
  pbTitle: { fontSize:"14px", fontWeight:"500", color:"#e8f0e4" },
  pbPct: { fontSize:"14px", fontWeight:"500", color:"#e85d1a" },
  pbTrack: { height:"8px", background:"#1a2318", borderRadius:"4px", overflow:"hidden" },
  pbFill: { height:"100%", background:"#e85d1a", borderRadius:"4px" },
  pbSub: { fontSize:"12px", color:"#7a9470", marginTop:"6px" },
  tabRow: { display:"flex", background:"#222d1f", borderRadius:"10px", padding:"4px", marginBottom:"1rem", border:"0.5px solid #2e3d2a" },
  tab: { flex:1, padding:"7px", textAlign:"center", fontSize:"12px", color:"#7a9470", borderRadius:"8px", cursor:"pointer", border:"none", background:"transparent" },
  tabActive: { flex:1, padding:"7px", textAlign:"center", fontSize:"12px", color:"#fff", borderRadius:"8px", cursor:"pointer", border:"none", background:"#e85d1a", fontWeight:"500" },
  emptyState: { textAlign:"center", padding:"3rem 1rem" },
  histCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"14px", padding:"1rem", marginBottom:"10px", display:"flex", alignItems:"center", gap:"12px" },
  histIcon: { fontSize:"20px", flexShrink:0 },
  histInfo: { flex:1 },
  histName: { fontSize:"14px", fontWeight:"500", color:"#e8f0e4" },
  histSub: { fontSize:"12px", color:"#7a9470", marginTop:"2px" },
  histRight: { display:"flex", flexDirection:"column", alignItems:"flex-end", gap:"5px" },
  histTime: { fontSize:"12px", color:"#7a9470" },
  badge: { fontSize:"10px", padding:"3px 8px", borderRadius:"6px", fontWeight:"500" },
  bottomNav: { position:"fixed", bottom:0, left:0, right:0, background:"#222d1f", borderTop:"0.5px solid #2e3d2a", display:"flex", alignItems:"center", justifyContent:"space-around", padding:"12px 0 16px", zIndex:10 },
  navItem: { display:"flex", flexDirection:"column", alignItems:"center", gap:"4px", cursor:"pointer", color:"#4a6045", fontSize:"20px" },
  navLabel: { fontSize:"10px" },
  fab: { width:"48px", height:"48px", borderRadius:"14px", background:"#e85d1a", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:"22px", cursor:"pointer", marginTop:"-20px" }
};