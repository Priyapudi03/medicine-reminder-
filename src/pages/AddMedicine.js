import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import axios from "axios";

export default function AddMedicine() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", type: "Tablet", dosage: "", duration: "",
    dosesPerDay: 1, whenToTake: "Before meal",
    times: ["09:00 AM"], days: ["Sun","Mon","Tue","Wed","Thu"],
    notes: "", quantity: "", refillAlert: true
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const types = ["Tablet","Capsule","Injection","Other"];
  const allDays = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const whenOptions = ["Before meal","After meal","With meal","Empty stomach","Before sleep"];

  const toggleDay = (day) => {
    setForm(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }));
  };

  const handleSubmit = async () => {
    if (!form.name) return setError("Please enter medicine name!");
    try {
      const uid = auth.currentUser?.uid;
      await axios.post("http://localhost:5000/api/medicines/add", { ...form, uid });
      setSuccess("Medicine added successfully! ✅");
      setTimeout(() => navigate("/dashboard"), 1500);
    } catch (err) {
      setError("Failed to add medicine. Try again!");
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.topbar}>
        <div style={styles.backBtn} onClick={() => navigate("/dashboard")}>←</div>
        <div style={styles.title}>Add Medicine</div>
      </div>

      <div style={styles.content}>

        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        <div style={styles.sectionLabel}>Medicine type</div>
        <div style={styles.typeGrid}>
          {types.map(t => (
            <div key={t} style={form.type === t ? styles.typeCardActive : styles.typeCard}
              onClick={() => setForm({...form, type: t})}>
              <div style={styles.typeIcon}>
                {t === "Tablet" ? "💊" : t === "Capsule" ? "🔴" : t === "Injection" ? "💉" : "🩺"}
              </div>
              <div style={form.type === t ? styles.typeNameActive : styles.typeName}>{t}</div>
            </div>
          ))}
        </div>

        <div style={styles.sectionLabel}>Medicine details</div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Medicine name</label>
          <input style={styles.input} placeholder="e.g. Insulin, Vitamin D"
            value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
        </div>

        <div style={styles.row2}>
          <div>
            <label style={styles.label}>Dosage strength</label>
            <input style={styles.input} placeholder="e.g. 500mg"
              value={form.dosage} onChange={e => setForm({...form, dosage: e.target.value})} />
          </div>
          <div>
            <label style={styles.label}>Duration</label>
            <input style={styles.input} placeholder="e.g. 30 days"
              value={form.duration} onChange={e => setForm({...form, duration: e.target.value})} />
          </div>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Doses per day</label>
          <div style={styles.doseRow}>
            <button style={styles.doseBtn}
              onClick={() => setForm({...form, dosesPerDay: Math.max(1, form.dosesPerDay - 1)})}>−</button>
            <div style={styles.doseVal}>{form.dosesPerDay}</div>
            <button style={styles.doseBtn}
              onClick={() => setForm({...form, dosesPerDay: Math.min(6, form.dosesPerDay + 1)})}>+</button>
          </div>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>When to take</label>
          <select style={styles.input} value={form.whenToTake}
            onChange={e => setForm({...form, whenToTake: e.target.value})}>
            {whenOptions.map(w => <option key={w}>{w}</option>)}
          </select>
        </div>

        <div style={styles.sectionLabel}>Reminder times</div>

        {form.times.map((time, i) => (
          <div key={i} style={styles.timeRow}>
            <span style={{color:"#e85d1a"}}>⏰</span>
            <input style={styles.timeInput} type="time"
              value={time} onChange={e => {
                const newTimes = [...form.times];
                newTimes[i] = e.target.value;
                setForm({...form, times: newTimes});
              }} />
            {form.times.length > 1 && (
              <span style={styles.delBtn}
                onClick={() => setForm({...form, times: form.times.filter((_,idx) => idx !== i)})}>🗑</span>
            )}
          </div>
        ))}

        <button style={styles.addTimeBtn}
          onClick={() => setForm({...form, times: [...form.times, "12:00"]})}>
          + Add reminder time
        </button>

        <div style={styles.sectionLabel}>Days of week</div>
        <div style={styles.daysGrid}>
          {allDays.map(day => (
            <button key={day}
              style={form.days.includes(day) ? styles.dayActive : styles.dayBtn}
              onClick={() => toggleDay(day)}>{day}</button>
          ))}
        </div>

        <div style={styles.sectionLabel}>Additional info</div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Notes</label>
          <textarea style={styles.textarea} placeholder="e.g. Take with warm water..."
            value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Total quantity (for refill alert)</label>
          <input style={styles.input} type="number" placeholder="e.g. 30"
            value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} />
        </div>

        <div style={styles.refillRow}>
          <div>
            <div style={{color:"#e8f0e4", fontSize:"14px"}}>Refill alert</div>
            <div style={{color:"#7a9470", fontSize:"12px"}}>Notify when stock is low</div>
          </div>
          <div style={form.refillAlert ? styles.toggleOn : styles.toggleOff}
            onClick={() => setForm({...form, refillAlert: !form.refillAlert})}>
            <div style={{...styles.knob, left: form.refillAlert ? "21px" : "3px"}}></div>
          </div>
        </div>

        <button style={styles.btnPrimary} onClick={handleSubmit}>
          Save Medicine ✓
        </button>

      </div>
    </div>
  );
}

const styles = {
  page: { minHeight:"100vh", background:"#1a2318", fontFamily:"sans-serif", paddingBottom:"2rem" },
  topbar: { background:"#222d1f", borderBottom:"0.5px solid #2e3d2a", padding:"1.25rem", display:"flex", alignItems:"center", gap:"12px" },
  backBtn: { width:"36px", height:"36px", borderRadius:"10px", background:"#1a2318", border:"0.5px solid #2e3d2a", display:"flex", alignItems:"center", justifyContent:"center", color:"#7a9470", cursor:"pointer", fontSize:"18px" },
  title: { fontSize:"18px", fontWeight:"500", color:"#e8f0e4" },
  content: { padding:"1.25rem" },
  sectionLabel: { fontSize:"11px", color:"#e85d1a", letterSpacing:"0.8px", textTransform:"uppercase", marginBottom:"0.75rem", marginTop:"1.25rem" },
  typeGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px", marginBottom:"0.5rem" },
  typeCard: { background:"#222d1f", border:"0.5px solid #2e3d2a", borderRadius:"14px", padding:"1rem", display:"flex", flexDirection:"column", alignItems:"center", gap:"8px", cursor:"pointer" },
  typeCardActive: { background:"#2a1f10", border:"1.5px solid #e85d1a", borderRadius:"14px", padding:"1rem", display:"flex", flexDirection:"column", alignItems:"center", gap:"8px", cursor:"pointer" },
  typeIcon: { fontSize:"24px" },
  typeName: { fontSize:"13px", color:"#7a9470" },
  typeNameActive: { fontSize:"13px", color:"#e85d1a", fontWeight:"500" },
  formGroup: { marginBottom:"0.85rem" },
  label: { fontSize:"12px", color:"#7a9470", marginBottom:"5px", display:"block" },
  input: { width:"100%", background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"10px", padding:"10px 13px", fontSize:"14px", color:"#e8f0e4", outline:"none", boxSizing:"border-box", fontFamily:"sans-serif" },
  row2: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px", marginBottom:"0.85rem" },
  doseRow: { display:"flex", alignItems:"center", background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"10px", overflow:"hidden" },
  doseBtn: { width:"44px", height:"42px", background:"transparent", border:"none", color:"#e85d1a", fontSize:"20px", cursor:"pointer" },
  doseVal: { flex:1, textAlign:"center", fontSize:"16px", fontWeight:"500", color:"#e8f0e4", borderLeft:"0.5px solid #2e3d2a", borderRight:"0.5px solid #2e3d2a", padding:"10px 0" },
  timeRow: { background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"10px", padding:"10px 13px", display:"flex", alignItems:"center", gap:"10px", marginBottom:"8px" },
  timeInput: { flex:1, background:"transparent", border:"none", color:"#e8f0e4", fontSize:"14px", outline:"none" },
  delBtn: { cursor:"pointer", fontSize:"16px" },
  addTimeBtn: { width:"100%", background:"#1a2318", border:"0.5px dashed #2e3d2a", borderRadius:"10px", padding:"10px", color:"#7a9470", fontSize:"13px", cursor:"pointer", marginBottom:"0.5rem" },
  daysGrid: { display:"flex", gap:"7px", flexWrap:"wrap" },
  dayBtn: { width:"38px", height:"38px", borderRadius:"10px", background:"#1a2318", border:"0.5px solid #2e3d2a", color:"#7a9470", fontSize:"12px", cursor:"pointer" },
  dayActive: { width:"38px", height:"38px", borderRadius:"10px", background:"#e85d1a", border:"0.5px solid #e85d1a", color:"#fff", fontSize:"12px", cursor:"pointer", fontWeight:"500" },
  textarea: { width:"100%", background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"10px", padding:"10px 13px", fontSize:"14px", color:"#e8f0e4", outline:"none", resize:"none", minHeight:"70px", fontFamily:"sans-serif", boxSizing:"border-box" },
  refillRow: { display:"flex", alignItems:"center", justifyContent:"space-between", background:"#1a2318", border:"0.5px solid #2e3d2a", borderRadius:"10px", padding:"10px 13px", marginBottom:"0.85rem" },
  toggleOn: { width:"42px", height:"24px", borderRadius:"12px", background:"#e85d1a", position:"relative", cursor:"pointer" },
  toggleOff: { width:"42px", height:"24px", borderRadius:"12px", background:"#2e3d2a", position:"relative", cursor:"pointer" },
  knob: { width:"18px", height:"18px", borderRadius:"50%", background:"#fff", position:"absolute", top:"3px", transition:"left 0.2s" },
  btnPrimary: { width:"100%", background:"#e85d1a", color:"#fff", border:"none", borderRadius:"10px", padding:"13px", fontSize:"15px", fontWeight:"500", cursor:"pointer", marginTop:"1rem" },
  error: { color:"#e24b4a", fontSize:"13px", marginBottom:"1rem", background:"#501313", padding:"10px", borderRadius:"8px" },
  success: { color:"#5dcaa5", fontSize:"13px", marginBottom:"1rem", background:"#085041", padding:"10px", borderRadius:"8px" }
};