import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import axios from "axios";

export default function Reminders() {
  const navigate = useNavigate();
  const [medicines, setMedicines] = useState([]);
  const [notifications, setNotifications] = useState(true);
  const [sound, setSound] = useState("Default");
  const [snooze, setSnooze] = useState(true);

  useEffect(() => {
    fetchMedicines();
    requestNotificationPermission();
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

  const requestNotificationPermission = async () => {
    if ("Notification" in window) {
      await Notification.requestPermission();
    }
  };

  const sendTestNotification = (medName, time) => {
    if (Notification.permission === "granted") {
      new Notification("💊 MediCare Reminder", {
        body: `Time to take ${medName} at ${time}`,
        icon: "/favicon.ico"
      });
    }
  };

  const sounds = ["Default", "Chime", "Bell", "Beep"];

  return (
    <div style={styles.page}>

      <div style={styles.topbar}>
        <div style={styles.backBtn} onClick={() => navigate("/dashboard")}>←</div>
        <div style={styles.title}>Reminders</div>
        <div style={styles.addBtn} onClick={() => navigate("/add-medicine")}>+</div>
      </div>

      <div style={styles.content}>

        <div style={styles.sectionLabel}>Medicine reminders</div>

        {medicines.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={{fontSize:"48px", marginBottom:"1rem"}}>⏰</div>
            <div style={{color:"#7a9470", fontSize:"14px", marginBottom:"1rem"}}>No reminders set yet</div>
            <button style={styles.btnPrimary} onClick={() => navigate("/add-medicine")}>
              Add Medicine
            </button>
          </div>
        ) : (
          medicines.map(med => (
            <div key={med._id} style={styles.remCard}>
              <div style={styles.remTop}>
                <div style={styles.remLeft}>
                  <div style={styles.remIcon}>
                    {med.type === "Tablet" ? "💊" : med.type === "Capsule" ? "🔴" : med.type === "Injection" ? "💉" : "🩺"}
                  </div>
                  <div>
                    <div style={styles.remName}>{med.name}</div>
                    <div style={styles.remType}>{med.type} · {med.duration}</div>
                  </div>
                </div>
                <button style={styles.testBtn}
                  onClick={() => sendTestNotification(med.name, med.times?.[0])}>
                  🔔 Test
                </button>
              </div>

              <div style={styles.timeChips}>
                {med.times?.map((t, i) => (
                  <div key={i} style={styles.timeChip}>⏰ {t}</div>
                ))}
              </div>

              <div style={styles.daysRow}>
                {med.days?.map(d => (
                  <div key={d} style={styles.dayPill}>{d}</div>
                ))}
              </div>
            </div>
          ))
        )}

        <div style={styles.sectionLabel}>Notification settings</div>

        <div style={styles.settingCard}>
          <div style={styles.settingLeft}>
            <div style={styles.settingIcon}>🔔</div>
            <div>
              <div style={styles.settingTitle}>Push notifications</div>
              <div style={styles.settingSub}>Get alerts on your device</div>
            </div>
          </div>
          <div style={notifications ? styles.toggleOn : styles.toggleOff}
            onClick={() => setNotifications(!notifications)}>
            <div style={{...styles.knob, left: notifications ? "21px" : "3px"}}></div>
          </div>
        </div>

        <div style={styles.settingCard}>
          <div style={styles.settingLeft}>
            <div style={styles.settingIcon}>🔁</div>
            <div>
              <div style={styles.settingTitle}>Snooze reminders</div>
              <div style={styles.settingSub}>Repeat after 10 minutes</div>
            </div>
          </div>
          <div style={snooze ? styles.toggleOn : styles.toggleOff}
            onClick={() => setSnooze(!snooze)}>
            <div style={{...styles.knob, left: snooze ? "21px" : "3px"}}></div>
          </div>
        </div>

        <div style={styles.sectionLabel}>Alarm sound</div>
        <div style={styles.soundRow}>
          {sounds.map(s => (
            <button key={s}
              style={sound === s ? styles.soundActive : styles.soundBtn}
              onClick={() => setSound(s)}>{s}</button>
          ))}
        </div>

      </div>

      <div style={styles.bottomNav}>
        <div style={styles.navItem} onClick={() => navigate("/dashboard")}>🏠<div style={styles.navLabel}>Home</div></div>
        <div style={styles.navItem} onClick={() => navigate("/history")}>📅<div style={styles.navLabel}>History</div></div>
        <div style={styles.fab} onClick={() => navigate("/add-medicine")}>+</div>
        <div style={{...styles.navItem, color:"#e85d1a"}}>⏰<div style={styles.navLabel}>Reminders</div></div>
        <div style={styles.navItem} onClick={() => navigate("/profile")}>👤<div style={styles.navLabel}>Profile</div></div>
      </div>

    </div>
  );
}

const styles = {
  page: { minHeight:"100vh", background:"#1a2318", fontFamily:"sans-serif", paddingBottom:"90px" },
  topbar: { background:"#222d1f", borderBottom:"0.5px solid #2e3d2a", padding:"1.25rem", display:"flex", alignItems:"center", gap:"12px" },
  backBtn: { width:"36px", height:"36px", borderRadius:"10px", background:"#1a2318", border:"0.5px solid #2e3d2a", display:"flex", alignItems:"center", justifyContent:"center", color:"#7a9470", cursor:"pointer", fontSize:"18px" },
  title: { fontSize:"18px", fontWeight:"500", color:"#e8f0e4", flex:1 },
  addBtn: { width:"36px", height:"36px", borderRadius:"10px", background:"#e85d1a", border:"none", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:"20px", cursor:"pointer" },
  content: { padding:"1.25rem" },
  sectionLabel: { fontSize:"11px", color:"#e85d1a", letterSpacing:"0.8px", textTransform:"uppercase", marginBottom:"0.75rem", marginTop:"1.25rem" },
  emptyState: { textAlign:"center", padding:"3rem 1rem" },
  btnPrimary: { background:"#e85d1a", color:"#fff", border:"none", borderRadius:"10px", padding:"12px 24px", fontSize:"15px", cursor:"pointer" },
  remCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"14px", padding:"1rem", marginBottom:"10px" },
  remTop: { display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"10px" },
  remLeft: { display:"flex", alignItems:"center", gap:"10px" },
  remIcon: { fontSize:"24px" },
  remName: { fontSize:"14px", fontWeight:"500", color:"#e8f0e4" },
  remType: { fontSize:"12px", color:"#7a9470", marginTop:"2px" },
  testBtn: { background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"8px", padding:"6px 10px", color:"#e85d1a", fontSize:"12px", cursor:"pointer" },
  timeChips: { display:"flex", flexWrap:"wrap", gap:"7px", marginBottom:"8px" },
  timeChip: { background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"8px", padding:"5px 10px", fontSize:"12px", color:"#e8f0e4" },
  daysRow: { display:"flex", gap:"5px", flexWrap:"wrap" },
  dayPill: { fontSize:"10px", padding:"3px 8px", borderRadius:"6px", background:"#3d2510", color:"#e85d1a", border:"0.5px solid #e85d1a44" },
  settingCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"14px", padding:"1rem", marginBottom:"10px", display:"flex", alignItems:"center", justifyContent:"space-between" },
  settingLeft: { display:"flex", alignItems:"center", gap:"10px" },
  settingIcon: { fontSize:"20px" },
  settingTitle: { fontSize:"14px", fontWeight:"500", color:"#e8f0e4" },
  settingSub: { fontSize:"12px", color:"#7a9470", marginTop:"2px" },
  toggleOn: { width:"42px", height:"24px", borderRadius:"12px", background:"#e85d1a", position:"relative", cursor:"pointer" },
  toggleOff: { width:"42px", height:"24px", borderRadius:"12px", background:"#2e3d2a", position:"relative", cursor:"pointer" },
  knob: { width:"18px", height:"18px", borderRadius:"50%", background:"#fff", position:"absolute", top:"3px", transition:"left 0.2s" },
  soundRow: { display:"flex", gap:"8px", flexWrap:"wrap" },
  soundBtn: { padding:"7px 14px", borderRadius:"8px", background:"#1a2318", border:"0.5px solid #2e3d2a", color:"#7a9470", fontSize:"12px", cursor:"pointer" },
  soundActive: { padding:"7px 14px", borderRadius:"8px", background:"#3d2510", border:"0.5px solid #e85d1a44", color:"#e85d1a", fontSize:"12px", cursor:"pointer" },
  bottomNav: { position:"fixed", bottom:0, left:0, right:0, background:"#222d1f", borderTop:"0.5px solid #2e3d2a", display:"flex", alignItems:"center", justifyContent:"space-around", padding:"12px 0 16px", zIndex:10 },
  navItem: { display:"flex", flexDirection:"column", alignItems:"center", gap:"4px", cursor:"pointer", color:"#4a6045", fontSize:"20px" },
  navLabel: { fontSize:"10px" },
  fab: { width:"48px", height:"48px", borderRadius:"14px", background:"#e85d1a", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:"22px", cursor:"pointer", marginTop:"-20px" }
};