// src/components/TransactionEditModal.jsx
import React, { useState } from "react";

export default function TransactionEditModal({ tx, onClose, onSave }) {
  const [form, setForm] = useState({
    ...tx
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-card" onClick={(e)=>e.stopPropagation()}>
        <h3 style={{marginTop:0, color:'var(--color-primary)'}}>Edit Transaction</h3>
        <form onSubmit={handleSubmit}>
          <label>Date</label>
          <input type="date" value={form.date?.split("T")[0] || form.date || ""} onChange={(e)=>setForm(f=>({...f, date: e.target.value}))} />
          <label>Description</label>
          <input value={form.description || ""} onChange={(e)=>setForm(f=>({...f, description: e.target.value}))} />
          <label>Category</label>
          <input value={form.category || ""} onChange={(e)=>setForm(f=>({...f, category: e.target.value}))} />
          <label>Amount (use negative for expense)</label>
          <input type="number" value={form.amount || 0} onChange={(e)=>setForm(f=>({...f, amount: Number(e.target.value)}))} />
          <div style={{display:'flex', gap:8, marginTop:8}}>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
            <button type="button" className="btn" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
