import { useState, useEffect, useRef, useCallback } from "react";
import "./index.css";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const PHARMACY_INFO = {
  name: "MedPlus Pharmacy",
  address: "123 Health Street, Medical District",
  city: "Dhaka, Bangladesh",
  phone: "+880 1700-000000",
  email: "info@medplus.com",
  license: "PHARM-2024-001",
};

const generateId = () => Math.random().toString(36).substr(2, 9).toUpperCase();
const today = new Date();
const fmt = (d) => d.toISOString().split("T")[0];

const MOCK_MEDICINES = [
  { id: "M001", name: "Paracetamol 500mg", generic: "Acetaminophen", category: "Analgesic", barcode: "8901234560001", supplier: "S001", purchasePrice: 2.5, sellingPrice: 5.0, stock: 450, minStock: 50, expiryDate: fmt(new Date(today.getFullYear() + 1, 5, 30)), batch: "B2024-001", manufacturer: "Square Pharma", unit: "Tablet" },
  { id: "M002", name: "Amoxicillin 250mg", generic: "Amoxicillin", category: "Antibiotic", barcode: "8901234560002", supplier: "S002", purchasePrice: 8.0, sellingPrice: 15.0, stock: 120, minStock: 30, expiryDate: fmt(new Date(today.getFullYear() + 1, 8, 15)), batch: "B2024-002", manufacturer: "Beximco Pharma", unit: "Capsule" },
  { id: "M003", name: "Metformin 500mg", generic: "Metformin HCl", category: "Antidiabetic", barcode: "8901234560003", supplier: "S001", purchasePrice: 3.0, sellingPrice: 7.0, stock: 25, minStock: 40, expiryDate: fmt(new Date(today.getFullYear() + 2, 2, 20)), batch: "B2024-003", manufacturer: "ACME Pharma", unit: "Tablet" },
  { id: "M004", name: "Atorvastatin 20mg", generic: "Atorvastatin", category: "Cardiovascular", barcode: "8901234560004", supplier: "S003", purchasePrice: 12.0, sellingPrice: 25.0, stock: 80, minStock: 20, expiryDate: fmt(new Date(today.getFullYear(), today.getMonth() + 2, 10)), batch: "B2024-004", manufacturer: "Renata Pharma", unit: "Tablet" },
  { id: "M005", name: "Omeprazole 20mg", generic: "Omeprazole", category: "Antacid", barcode: "8901234560005", supplier: "S002", purchasePrice: 5.0, sellingPrice: 12.0, stock: 200, minStock: 30, expiryDate: fmt(new Date(today.getFullYear() + 1, 11, 31)), batch: "B2024-005", manufacturer: "Incepta Pharma", unit: "Capsule" },
  { id: "M006", name: "Azithromycin 500mg", generic: "Azithromycin", category: "Antibiotic", barcode: "8901234560006", supplier: "S001", purchasePrice: 15.0, sellingPrice: 30.0, stock: 60, minStock: 20, expiryDate: fmt(new Date(today.getFullYear() + 1, 3, 25)), batch: "B2024-006", manufacturer: "Square Pharma", unit: "Tablet" },
  { id: "M007", name: "Amlodipine 5mg", generic: "Amlodipine", category: "Cardiovascular", barcode: "8901234560007", supplier: "S003", purchasePrice: 4.0, sellingPrice: 10.0, stock: 15, minStock: 30, expiryDate: fmt(new Date(today.getFullYear() + 1, 7, 14)), batch: "B2024-007", manufacturer: "Healthcare Pharma", unit: "Tablet" },
  { id: "M008", name: "Cetirizine 10mg", generic: "Cetirizine HCl", category: "Antihistamine", barcode: "8901234560008", supplier: "S002", purchasePrice: 1.5, sellingPrice: 4.0, stock: 300, minStock: 50, expiryDate: fmt(new Date(today.getFullYear() + 2, 0, 5)), batch: "B2024-008", manufacturer: "Drug Intl", unit: "Tablet" },
  { id: "M009", name: "Vitamin D3 1000IU", generic: "Cholecalciferol", category: "Supplement", barcode: "8901234560009", supplier: "S004", purchasePrice: 6.0, sellingPrice: 14.0, stock: 10, minStock: 25, expiryDate: fmt(new Date(today.getFullYear(), today.getMonth() + 1, 15)), batch: "B2024-009", manufacturer: "Nuvista Pharma", unit: "Capsule" },
  { id: "M010", name: "Insulin Glargine", generic: "Insulin Glargine", category: "Antidiabetic", barcode: "8901234560010", supplier: "S003", purchasePrice: 45.0, sellingPrice: 80.0, stock: 35, minStock: 15, expiryDate: fmt(new Date(today.getFullYear() + 1, 5, 1)), batch: "B2024-010", manufacturer: "Novo Nordisk", unit: "Vial" },
];

const MOCK_SUPPLIERS = [
  { id: "S001", name: "Square Pharmaceuticals", contact: "Mr. Rahman", phone: "+880 1700-111111", email: "supply@square.com", address: "Dhaka, Bangladesh", balance: 15000, totalPurchases: 85000 },
  { id: "S002", name: "Beximco Pharma", contact: "Ms. Fatema", phone: "+880 1700-222222", email: "supply@beximco.com", address: "Gazipur, Bangladesh", balance: 8500, totalPurchases: 62000 },
  { id: "S003", name: "Renata Limited", contact: "Mr. Karim", phone: "+880 1700-333333", email: "supply@renata.com", address: "Chittagong, Bangladesh", balance: 0, totalPurchases: 43000 },
  { id: "S004", name: "Healthcare Pharma", contact: "Mr. Hasan", phone: "+880 1700-444444", email: "supply@healthcare.com", address: "Sylhet, Bangladesh", balance: 3200, totalPurchases: 21000 },
];

const MOCK_CUSTOMERS = [
  { id: "C001", name: "Ahmed Ali", phone: "+880 1700-555555", email: "ahmed@email.com", address: "Gulshan, Dhaka", totalPurchases: 12500, visits: 24, loyaltyPoints: 125 },
  { id: "C002", name: "Fatema Khatun", phone: "+880 1700-666666", email: "fatema@email.com", address: "Dhanmondi, Dhaka", totalPurchases: 8900, visits: 18, loyaltyPoints: 89 },
  { id: "C003", name: "Mohammad Hasan", phone: "+880 1700-777777", email: "hasan@email.com", address: "Mirpur, Dhaka", totalPurchases: 21000, visits: 45, loyaltyPoints: 210 },
  { id: "C004", name: "Nasrin Begum", phone: "+880 1700-888888", email: "nasrin@email.com", address: "Uttara, Dhaka", totalPurchases: 5600, visits: 12, loyaltyPoints: 56 },
];

const generateSalesData = () => {
  const sales = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    sales.push({ date: fmt(d), amount: Math.floor(Math.random() * 8000) + 2000, invoices: Math.floor(Math.random() * 30) + 10 });
  }
  return sales;
};
const SALES_DATA = generateSalesData();

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const currency = (n) => `৳${(+n).toFixed(2)}`;
const dateStr = (d) => new Date(d).toLocaleDateString("en-BD", { day: "2-digit", month: "short", year: "numeric" });
const getDaysToExpiry = (ds) => Math.ceil((new Date(ds) - new Date()) / (1000 * 60 * 60 * 24));

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Icons = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  pos: <><rect x="1" y="4" width="22" height="16" rx="2"/><path d="M1 10h22"/></>,
  inventory: <><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></>,
  purchase: <><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 01-8 0"/></>,
  suppliers: <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></>,
  customers: <><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
  reports: <><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></>,
  search: <><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></>,
  plus: <><path d="M12 5v14"/><path d="M5 12h14"/></>,
  minus: <path d="M5 12h14"/>,
  trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></>,
  printer: <><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></>,
  warning: <><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></>,
  check: <><polyline points="20 6 9 17 4 12"/></>,
  close: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  money: <><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></>,
  card: <><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></>,
  logout: <><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
  bell: <><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></>,
  edit: <><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
  download: <><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
  trending: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
};

const SvgIcon = ({ icon, size = 17, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {icon}
  </svg>
);

// ─── NOTIFICATION ─────────────────────────────────────────────────────────────
let nid = 0;
const NotifSystem = ({ notifs, remove }) => (
  <div style={{ position: "fixed", top: 76, right: 20, zIndex: 2000, display: "flex", flexDirection: "column", gap: 8 }}>
    {notifs.map(n => (
      <div key={n.id} style={{ background: "white", borderRadius: 12, padding: "12px 16px", minWidth: 280, boxShadow: "0 8px 24px rgba(0,0,0,0.12)", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 10, borderLeft: `4px solid ${n.type === "success" ? "#10b981" : n.type === "warning" ? "#f59e0b" : n.type === "error" ? "#ef4444" : "#0ea5e9"}`, animation: "slideIn 0.3s ease" }}>
        <SvgIcon icon={n.type === "success" ? Icons.check : Icons.warning} size={16} color={n.type === "success" ? "#10b981" : n.type === "warning" ? "#f59e0b" : "#ef4444"} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: "#0f172a" }}>{n.title}</div>
          <div style={{ fontSize: 12, color: "#64748b" }}>{n.message}</div>
        </div>
        <button onClick={() => remove(n.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#94a3b8", padding: 2 }}>✕</button>
      </div>
    ))}
  </div>
);

// ─── LOGIN ────────────────────────────────────────────────────────────────────
const Login = ({ onLogin }) => {
  const [email, setEmail] = useState("admin@medplus.com");
  const [password, setPassword] = useState("admin123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = () => {
    if (!email || !password) { setError("Please enter email and password"); return; }
    setLoading(true);
    setTimeout(() => {
      if (password === "admin123") onLogin({ name: "Admin User", role: "Admin", email });
      else { setError("Invalid credentials. Password: admin123"); setLoading(false); }
    }, 900);
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 40%, #e0f7fa 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 440 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 64, height: 64, background: "linear-gradient(135deg, #0ea5e9, #0284c7)", borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: "0 8px 24px rgba(14,165,233,0.3)" }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
            </svg>
          </div>
          <h1 style={{ color: "#0f172a", fontSize: 30, fontWeight: 800, letterSpacing: "-0.5px" }}>MedPlus</h1>
          <p style={{ color: "#64748b", fontSize: 15, marginTop: 4 }}>Pharmacy Management System</p>
        </div>

        {/* Card */}
        <div style={{ background: "white", borderRadius: 22, padding: 36, boxShadow: "0 12px 40px rgba(14,165,233,0.12), 0 2px 8px rgba(0,0,0,0.06)", border: "1px solid #e0f2fe" }}>
          <h2 style={{ fontSize: 21, fontWeight: 800, marginBottom: 4, color: "#0f172a" }}>Welcome Back</h2>
          <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 26 }}>Sign in to your pharmacy dashboard</p>

          {error && (
            <div style={{ background: "#fee2e2", color: "#991b1b", border: "1px solid #fca5a5", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 18 }}>{error}</div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>Email Address</label>
            <input
              style={{ width: "100%", padding: "11px 14px", border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 14, fontFamily: "inherit", color: "#0f172a", background: "#fafcff", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s" }}
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              onFocus={e => e.target.style.borderColor = "#0ea5e9"}
              onBlur={e => e.target.style.borderColor = "#e2e8f0"}
            />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>Password</label>
            <input
              style={{ width: "100%", padding: "11px 14px", border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 14, fontFamily: "inherit", color: "#0f172a", background: "#fafcff", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s" }}
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleLogin()}
              onFocus={e => e.target.style.borderColor = "#0ea5e9"}
              onBlur={e => e.target.style.borderColor = "#e2e8f0"}
            />
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            style={{ width: "100%", padding: "13px 20px", background: loading ? "#93c5fd" : "linear-gradient(135deg, #0ea5e9, #0284c7)", color: "white", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(14,165,233,0.3)", transition: "all 0.2s" }}
          >
            {loading ? "Signing in..." : "Sign In →"}
          </button>

          
        </div>
        <p style={{ textAlign: "center", color: "#94a3b8", fontSize: 12, marginTop: 20 }}>© 2024 MedPlus Pharmacy System · All rights reserved</p>
      </div>
    </div>
  );
};

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const Sidebar = ({ page, setPage, user, onLogout, alertCount }) => {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Icons.dashboard, section: "main" },
    { id: "pos", label: "POS Terminal", icon: Icons.pos, section: "main" },
    { id: "inventory", label: "Inventory", icon: Icons.inventory, section: "main" },
    { id: "purchases", label: "Purchases", icon: Icons.purchase, section: "management" },
    { id: "suppliers", label: "Suppliers", icon: Icons.suppliers, section: "management" },
    { id: "customers", label: "Customers", icon: Icons.customers, section: "management" },
    { id: "reports", label: "Reports", icon: Icons.reports, section: "analytics" },
    { id: "settings", label: "Settings", icon: Icons.settings, section: "system" },
  ];
  const sections = [
    { key: "main", label: "Main" },
    { key: "management", label: "Management" },
    { key: "analytics", label: "Analytics" },
    { key: "system", label: "System" },
  ];

  return (
    <aside style={{
      width: 240, height: "100vh", background: "white",
      display: "flex", flexDirection: "column", flexShrink: 0,
      borderRight: "1px solid #e2e8f0", boxShadow: "2px 0 12px rgba(14,165,233,0.06)"
    }}>
      {/* Logo */}
      <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid #f1f5f9" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <div style={{ width: 40, height: 40, background: "linear-gradient(135deg, #0ea5e9, #0284c7)", borderRadius: 11, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 10px rgba(14,165,233,0.25)", flexShrink: 0 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
            </svg>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 17, color: "#0f172a", letterSpacing: "-0.3px" }}>MedPlus</div>
            <div style={{ fontSize: 10, color: "#94a3b8", fontWeight: 600, letterSpacing: "0.8px", textTransform: "uppercase" }}>Pharmacy POS</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: "auto", padding: "12px 0" }}>
        {sections.map(sec => (
          <div key={sec.key}>
            <div style={{ padding: "10px 20px 5px", fontSize: 10, fontWeight: 700, color: "#b0bec5", letterSpacing: "1.2px", textTransform: "uppercase" }}>{sec.label}</div>
            {navItems.filter(n => n.section === sec.key).map(item => {
              const isActive = page === item.id;
              return (
                <div key={item.id}
                  onClick={() => setPage(item.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "9px 14px", margin: "1px 10px", borderRadius: 10,
                    cursor: "pointer", transition: "all 0.18s",
                    background: isActive ? "#eff6ff" : "transparent",
                    color: isActive ? "#0284c7" : "#475569",
                    fontWeight: isActive ? 700 : 500, fontSize: 14,
                    borderLeft: isActive ? "3px solid #0ea5e9" : "3px solid transparent",
                  }}
                  onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.color = "#334155"; } }}
                  onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#475569"; } }}
                >
                  <SvgIcon icon={item.icon} size={16} color={isActive ? "#0284c7" : "#94a3b8"} />
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {item.id === "inventory" && alertCount > 0 && (
                    <span style={{ background: "#ef4444", color: "white", borderRadius: 10, padding: "1px 7px", fontSize: 10, fontWeight: 700 }}>{alertCount}</span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div style={{ padding: 12, borderTop: "1px solid #f1f5f9" }}>
        <div
          onClick={onLogout}
          style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: "#f8fafc", cursor: "pointer", border: "1px solid #f1f5f9", transition: "all 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.background = "#fee2e2"}
          onMouseLeave={e => e.currentTarget.style.background = "#f8fafc"}
        >
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg, #0ea5e9, #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
            {user.name[0]}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: "#0f172a", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
            <div style={{ fontSize: 11, color: "#94a3b8" }}>{user.role}</div>
          </div>
          <SvgIcon icon={Icons.logout} size={15} color="#94a3b8" />
        </div>
      </div>
    </aside>
  );
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const Dashboard = ({ medicines, addNotif }) => {
  const lowStock = medicines.filter(m => m.stock <= m.minStock);
  const expiring = medicines.filter(m => getDaysToExpiry(m.expiryDate) <= 90);
  const todaySales = SALES_DATA[SALES_DATA.length - 1];
  const yesterdaySales = SALES_DATA[SALES_DATA.length - 2];
  const weekTotal = SALES_DATA.slice(-7).reduce((s, d) => s + d.amount, 0);
  const monthTotal = SALES_DATA.reduce((s, d) => s + d.amount, 0);
  const maxSales = Math.max(...SALES_DATA.map(d => d.amount));
  const topMeds = [...medicines].slice(0, 5).map(m => ({ ...m, sold: Math.floor(Math.random() * 200) + 50 }));

  return (
    <div style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      {lowStock.length > 0 && (
        <div style={{ background: "#fef3c7", color: "#92400e", border: "1px solid #fcd34d", padding: "11px 16px", borderRadius: 12, marginBottom: 14, display: "flex", alignItems: "center", gap: 10, fontSize: 13, fontWeight: 500 }}>
          <SvgIcon icon={Icons.warning} size={16} color="#f59e0b" />
          <strong>{lowStock.length} medicines</strong>&nbsp;are running low on stock!
        </div>
      )}
      {expiring.length > 0 && (
        <div style={{ background: "#fee2e2", color: "#991b1b", border: "1px solid #fca5a5", padding: "11px 16px", borderRadius: 12, marginBottom: 14, display: "flex", alignItems: "center", gap: 10, fontSize: 13, fontWeight: 500 }}>
          <SvgIcon icon={Icons.warning} size={16} color="#ef4444" />
          <strong>{expiring.length} medicines</strong>&nbsp;will expire within 90 days!
        </div>
      )}

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 22 }}>
        {[
          { label: "Today's Sales", value: currency(todaySales.amount), change: `+${(((todaySales.amount - yesterdaySales.amount) / yesterdaySales.amount) * 100).toFixed(1)}%`, color: "#0ea5e9", bg: "#e0f2fe", icon: Icons.trending },
          { label: "This Week", value: currency(weekTotal), change: "+8.4%", color: "#10b981", bg: "#dcfce7", icon: Icons.money },
          { label: "This Month", value: currency(monthTotal), change: "+12.1%", color: "#8b5cf6", bg: "#ede9fe", icon: Icons.reports },
          { label: "Today Invoices", value: todaySales.invoices, change: "today", color: "#f59e0b", bg: "#fef3c7", icon: Icons.printer },
        ].map((s, i) => (
          <div key={i} style={{ background: "white", borderRadius: 16, padding: 20, border: "1px solid #f1f5f9", boxShadow: "0 1px 8px rgba(0,0,0,0.04)" }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
              <SvgIcon icon={s.icon} size={22} color={s.color} />
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 3 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>{s.label}</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#10b981", marginTop: 7 }}>↑ {s.change}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        {/* Chart */}
        <div style={{ background: "white", borderRadius: 16, padding: 20, border: "1px solid #f1f5f9" }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Sales — Last 30 Days</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 130 }}>
            {SALES_DATA.map((d, i) => (
              <div key={i} title={`${d.date}: ${currency(d.amount)}`} style={{ flex: 1, height: `${(d.amount / maxSales) * 120}px`, minHeight: 4, background: "linear-gradient(to top, #0ea5e9, #38bdf8)", borderRadius: "3px 3px 0 0", transition: "all 0.3s", cursor: "pointer" }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11, color: "#94a3b8" }}>
            <span>{SALES_DATA[0].date}</span><span>{SALES_DATA[SALES_DATA.length - 1].date}</span>
          </div>
        </div>

        {/* Top medicines */}
        <div style={{ background: "white", borderRadius: 16, padding: 20, border: "1px solid #f1f5f9" }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Top Selling Medicines</div>
          {topMeds.map((m, i) => {
            const maxSold = Math.max(...topMeds.map(t => t.sold));
            const colors = ["#0ea5e9","#10b981","#8b5cf6","#f59e0b","#ef4444"];
            return (
              <div key={m.id} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#334155" }}>{m.name}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: colors[i] }}>{m.sold}</span>
                </div>
                <div style={{ height: 6, background: "#f1f5f9", borderRadius: 3 }}>
                  <div style={{ height: "100%", width: `${(m.sold / maxSold) * 100}%`, background: colors[i], borderRadius: 3 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: "white", borderRadius: 16, padding: 20, border: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Low Stock Alert</div>
            <span style={{ background: "#fee2e2", color: "#991b1b", padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{lowStock.length} items</span>
          </div>
          {lowStock.length === 0 ? <p style={{ color: "#94a3b8", fontSize: 14 }}>All medicines well-stocked ✓</p> : lowStock.slice(0, 5).map(m => (
            <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid #f8fafc" }}>
              <div><div style={{ fontWeight: 600, fontSize: 13, color: "#334155" }}>{m.name}</div><div style={{ fontSize: 11, color: "#94a3b8" }}>{m.category}</div></div>
              <span style={{ background: "#fee2e2", color: "#991b1b", padding: "2px 8px", borderRadius: 8, fontSize: 12, fontWeight: 700 }}>{m.stock} left</span>
            </div>
          ))}
        </div>
        <div style={{ background: "white", borderRadius: 16, padding: 20, border: "1px solid #f1f5f9" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Expiry Alert</div>
            <span style={{ background: "#fef3c7", color: "#92400e", padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{expiring.length} items</span>
          </div>
          {expiring.length === 0 ? <p style={{ color: "#94a3b8", fontSize: 14 }}>No medicines expiring soon ✓</p> : expiring.slice(0, 5).map(m => {
            const days = getDaysToExpiry(m.expiryDate);
            return (
              <div key={m.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: "1px solid #f8fafc" }}>
                <div><div style={{ fontWeight: 600, fontSize: 13, color: "#334155" }}>{m.name}</div><div style={{ fontSize: 11, color: "#94a3b8" }}>Batch: {m.batch}</div></div>
                <span style={{ background: days <= 30 ? "#fee2e2" : "#fef3c7", color: days <= 30 ? "#991b1b" : "#92400e", padding: "2px 8px", borderRadius: 8, fontSize: 12, fontWeight: 700 }}>{days}d</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ─── POS ──────────────────────────────────────────────────────────────────────
const POSScreen = ({ medicines, setMedicines, addNotif, customers }) => {
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [payMethod, setPayMethod] = useState("cash");
  const [cashPaid, setCashPaid] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastInvoice, setLastInvoice] = useState(null);
  const [invoiceNum, setInvoiceNum] = useState(1001);
  const searchRef = useRef(null);
  const TAX = 5;

  useEffect(() => { searchRef.current?.focus(); }, []);

  const filteredMeds = medicines.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.generic.toLowerCase().includes(search.toLowerCase()) ||
    m.barcode.includes(search)
  ).slice(0, 24);

  const addToCart = (med) => {
    if (med.stock <= 0) { addNotif("error", "Out of Stock", `${med.name} is out of stock`); return; }
    const days = getDaysToExpiry(med.expiryDate);
    if (days <= 30) addNotif("warning", "Expiry Warning", `${med.name} expires in ${days} days`);
    setCart(prev => {
      const ex = prev.find(i => i.id === med.id);
      if (ex) {
        if (ex.qty >= med.stock) { addNotif("error", "Stock Limit", `Only ${med.stock} units available`); return prev; }
        return prev.map(i => i.id === med.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...med, qty: 1 }];
    });
    setSearch(""); searchRef.current?.focus();
  };

  const updateQty = (id, delta) => setCart(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i).filter(i => i.qty > 0));
  const removeItem = (id) => setCart(prev => prev.filter(i => i.id !== id));

  const subtotal = cart.reduce((s, i) => s + i.sellingPrice * i.qty, 0);
  const discountAmt = (subtotal * discount) / 100;
  const taxAmt = ((subtotal - discountAmt) * TAX) / 100;
  const total = subtotal - discountAmt + taxAmt;
  const change = payMethod === "cash" ? Math.max(0, parseFloat(cashPaid || 0) - total) : 0;

  const processPayment = () => {
    if (cart.length === 0) { addNotif("error", "Empty Cart", "Add medicines to cart first"); return; }
    if (payMethod === "cash" && parseFloat(cashPaid || 0) < total) { addNotif("error", "Insufficient", "Cash paid is less than total"); return; }
    const invoice = { id: `INV-${invoiceNum}`, date: new Date().toLocaleDateString("en-BD"), time: new Date().toLocaleTimeString("en-BD", { hour: "2-digit", minute: "2-digit" }), customer: selectedCustomer, items: [...cart], subtotal, discountAmt, taxAmt, total, payMethod, cashPaid: parseFloat(cashPaid || 0), change };
    setMedicines(prev => prev.map(m => { const item = cart.find(i => i.id === m.id); return item ? { ...m, stock: m.stock - item.qty } : m; }));
    setLastInvoice(invoice); setInvoiceNum(prev => prev + 1); setCart([]); setCashPaid(""); setDiscount(0); setSelectedCustomer(null); setShowReceipt(true);
    addNotif("success", "Sale Complete!", `Invoice ${invoice.id} — ${currency(total)}`);
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 370px", height: "calc(100vh - 64px)", overflow: "hidden" }}>
      {/* Left */}
      <div style={{ display: "flex", flexDirection: "column", borderRight: "1px solid #e2e8f0", overflow: "hidden", background: "#f8fafc" }}>
        <div style={{ padding: 16, background: "white", borderBottom: "1px solid #e2e8f0" }}>
          <div style={{ display: "flex", gap: 10, marginBottom: selectedCustomer ? 10 : 0 }}>
            <div style={{ flex: 1, position: "relative" }}>
              <SvgIcon icon={Icons.search} size={15} color="#94a3b8" />
              <input ref={searchRef} style={{ width: "100%", padding: "10px 14px 10px 38px", border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} placeholder="Search medicine or scan barcode (F2)..." value={search} onChange={e => setSearch(e.target.value)} onFocus={e => e.target.style.borderColor = "#0ea5e9"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
            </div>
            <select style={{ padding: "10px 32px 10px 14px", border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 13, fontFamily: "inherit", outline: "none", background: "white", cursor: "pointer", width: 140 }} onChange={e => setSelectedCustomer(customers.find(c => c.id === e.target.value) || null)}>
              <option value="">Walk-in</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          {selectedCustomer && <div style={{ padding: "7px 12px", background: "#e0f2fe", borderRadius: 8, fontSize: 12, color: "#0284c7", fontWeight: 600 }}>👤 {selectedCustomer.name} — {selectedCustomer.loyaltyPoints} loyalty pts</div>}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px,1fr))", gap: 10, alignContent: "start" }}>
          {filteredMeds.length === 0 ? (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: 50, color: "#94a3b8" }}>No medicines found</div>
          ) : filteredMeds.map(med => {
            const days = getDaysToExpiry(med.expiryDate);
            const isLow = med.stock <= med.minStock;
            return (
              <div key={med.id} onClick={() => addToCart(med)} style={{ background: "white", borderRadius: 13, padding: 13, cursor: med.stock === 0 ? "not-allowed" : "pointer", border: "2px solid transparent", transition: "all 0.18s", boxShadow: "0 1px 6px rgba(0,0,0,0.05)", opacity: med.stock === 0 ? 0.5 : 1 }}
                onMouseEnter={e => { if (med.stock > 0) { e.currentTarget.style.border = "2px solid #0ea5e9"; e.currentTarget.style.transform = "translateY(-2px)"; } }}
                onMouseLeave={e => { e.currentTarget.style.border = "2px solid transparent"; e.currentTarget.style.transform = "translateY(0)"; }}
              >
                <div style={{ fontWeight: 700, fontSize: 13, color: "#0f172a", marginBottom: 2 }}>{med.name}</div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 8 }}>{med.generic}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: 800, fontSize: 16, color: "#0ea5e9" }}>{currency(med.sellingPrice)}</span>
                  <span style={{ fontSize: 10, color: isLow ? "#ef4444" : "#10b981", fontWeight: 700 }}>{med.stock} {med.unit}s</span>
                </div>
                {days <= 90 && <span style={{ fontSize: 9, fontWeight: 700, background: days <= 30 ? "#fee2e2" : "#fef3c7", color: days <= 30 ? "#991b1b" : "#92400e", padding: "2px 6px", borderRadius: 5, display: "inline-block", marginTop: 5 }}>EXP {days}d</span>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Cart */}
      <div style={{ display: "flex", flexDirection: "column", background: "white", overflow: "hidden" }}>
        <div style={{ padding: "14px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div><div style={{ fontWeight: 700, fontSize: 15, color: "#0f172a" }}>Current Sale</div><div style={{ fontSize: 12, color: "#94a3b8" }}>{cart.length} item{cart.length !== 1 ? "s" : ""}</div></div>
          {cart.length > 0 && <button onClick={() => setCart([])} style={{ padding: "6px 12px", border: "1.5px solid #e2e8f0", borderRadius: 8, background: "white", fontSize: 12, fontWeight: 600, cursor: "pointer", color: "#64748b" }}>Clear</button>}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: 12 }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", padding: "50px 20px", color: "#94a3b8" }}><div style={{ fontSize: 40, marginBottom: 10 }}>🛒</div><p style={{ fontSize: 14 }}>Add medicines to cart</p></div>
          ) : cart.map(item => (
            <div key={item.id} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, padding: 11, background: "#f8fafc", borderRadius: 11, marginBottom: 7, border: "1px solid #f1f5f9" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#0f172a" }}>{item.name}</div>
                <div style={{ fontSize: 11, color: "#94a3b8" }}>{currency(item.sellingPrice)} × {item.qty}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 7 }}>
                  <button onClick={() => updateQty(item.id, -1)} style={{ width: 26, height: 26, borderRadius: 8, border: "1.5px solid #e2e8f0", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <SvgIcon icon={Icons.minus} size={12} />
                  </button>
                  <span style={{ fontWeight: 700, fontSize: 14, minWidth: 20, textAlign: "center" }}>{item.qty}</span>
                  <button onClick={() => updateQty(item.id, 1)} style={{ width: 26, height: 26, borderRadius: 8, border: "1.5px solid #e2e8f0", background: "white", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <SvgIcon icon={Icons.plus} size={12} />
                  </button>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                <span style={{ fontWeight: 800, fontSize: 14, color: "#0ea5e9" }}>{currency(item.sellingPrice * item.qty)}</span>
                <button onClick={() => removeItem(item.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444", padding: 3 }}>
                  <SvgIcon icon={Icons.trash} size={14} color="#ef4444" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: 14, borderTop: "1px solid #f1f5f9", background: "white" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b", whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: "0.4px" }}>Discount %</span>
            <input type="number" min="0" max="100" value={discount} onChange={e => setDiscount(Math.min(100, Math.max(0, +e.target.value)))} style={{ width: 64, padding: "6px 10px", border: "1.5px solid #e2e8f0", borderRadius: 8, fontSize: 14, textAlign: "center", fontFamily: "inherit", outline: "none", boxSizing: "border-box" }} />
          </div>

          <div style={{ borderTop: "1px solid #f1f5f9", paddingTop: 10, marginBottom: 10 }}>
            {[["Subtotal", currency(subtotal)], ...(discountAmt > 0 ? [[`Discount (${discount}%)`, `-${currency(discountAmt)}`]] : []), [`VAT (${TAX}%)`, currency(taxAmt)]].map(([l, v]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: "#94a3b8" }}>{l}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: l.includes("Discount") ? "#10b981" : "#334155" }}>{v}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, paddingTop: 8, borderTop: "2px solid #e2e8f0" }}>
              <span style={{ fontSize: 16, fontWeight: 800, color: "#0f172a" }}>TOTAL</span>
              <span style={{ fontSize: 22, fontWeight: 800, color: "#0ea5e9" }}>{currency(total)}</span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
            {[["cash", "💵 Cash"], ["card", "💳 Card"]].map(([v, lb]) => (
              <div key={v} onClick={() => setPayMethod(v)} style={{ padding: "10px 8px", borderRadius: 10, border: `2px solid ${payMethod === v ? "#0ea5e9" : "#e2e8f0"}`, background: payMethod === v ? "#e0f2fe" : "white", cursor: "pointer", textAlign: "center", fontSize: 13, fontWeight: 700, color: payMethod === v ? "#0284c7" : "#64748b", transition: "all 0.2s" }}>{lb}</div>
            ))}
          </div>

          {payMethod === "cash" && (
            <div style={{ marginBottom: 10 }}>
              <input type="number" placeholder="Cash received..." value={cashPaid} onChange={e => setCashPaid(e.target.value)} style={{ width: "100%", padding: "9px 14px", border: "1.5px solid #e2e8f0", borderRadius: 9, fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box", marginBottom: 6 }} />
              {cashPaid && parseFloat(cashPaid) >= total && (
                <div style={{ fontSize: 13, fontWeight: 700, color: "#166534", padding: "7px 12px", background: "#dcfce7", borderRadius: 8 }}>Change: {currency(change)}</div>
              )}
            </div>
          )}

          <button onClick={processPayment} style={{ width: "100%", padding: "13px 16px", background: "linear-gradient(135deg, #10b981, #059669)", color: "white", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(16,185,129,0.3)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <SvgIcon icon={Icons.check} size={18} color="white" /> Complete Payment
          </button>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && lastInvoice && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.45)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div style={{ background: "white", borderRadius: 20, width: "100%", maxWidth: 400, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ padding: "20px 24px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 800, fontSize: 17 }}>Invoice Generated!</span>
              <button onClick={() => setShowReceipt(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "#94a3b8" }}>✕</button>
            </div>
            <div style={{ padding: "20px 24px" }}>
              <div style={{ fontFamily: "monospace", fontSize: 12, background: "#fafafa", padding: 18, border: "1px dashed #cbd5e1", borderRadius: 8 }}>
                <div style={{ textAlign: "center", fontWeight: 700, fontSize: 15 }}>{PHARMACY_INFO.name}</div>
                <div style={{ textAlign: "center", color: "#666", fontSize: 11 }}>{PHARMACY_INFO.address}</div>
                <div style={{ textAlign: "center", color: "#666", fontSize: 11 }}>Tel: {PHARMACY_INFO.phone}</div>
                <div style={{ borderTop: "1px dashed #999", margin: "8px 0" }} />
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>Invoice:</span><span>{lastInvoice.id}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>Date:</span><span>{lastInvoice.date}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>Time:</span><span>{lastInvoice.time}</span></div>
                {lastInvoice.customer && <div style={{ display: "flex", justifyContent: "space-between" }}><span>Customer:</span><span>{lastInvoice.customer.name}</span></div>}
                <div style={{ borderTop: "1px dashed #999", margin: "8px 0" }} />
                {lastInvoice.items.map(item => (
                  <div key={item.id}>
                    <div>{item.name}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", color: "#555" }}><span>{item.qty} × {currency(item.sellingPrice)}</span><span>{currency(item.sellingPrice * item.qty)}</span></div>
                  </div>
                ))}
                <div style={{ borderTop: "1px dashed #999", margin: "8px 0" }} />
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>{currency(lastInvoice.subtotal)}</span></div>
                {lastInvoice.discountAmt > 0 && <div style={{ display: "flex", justifyContent: "space-between" }}><span>Discount</span><span>-{currency(lastInvoice.discountAmt)}</span></div>}
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>VAT (5%)</span><span>{currency(lastInvoice.taxAmt)}</span></div>
                <div style={{ borderTop: "1px dashed #999", margin: "8px 0" }} />
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: 14 }}><span>TOTAL</span><span>{currency(lastInvoice.total)}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between" }}><span>Payment</span><span style={{ textTransform: "capitalize" }}>{lastInvoice.payMethod}</span></div>
                {lastInvoice.payMethod === "cash" && <div style={{ display: "flex", justifyContent: "space-between" }}><span>Change</span><span>{currency(lastInvoice.change)}</span></div>}
                <div style={{ borderTop: "1px dashed #999", margin: "8px 0" }} />
                <div style={{ textAlign: "center", fontSize: 11 }}>Thank you for your purchase!</div>
                <div style={{ textAlign: "center", fontSize: 10, color: "#aaa" }}>{PHARMACY_INFO.license}</div>
              </div>
            </div>
            <div style={{ padding: "0 24px 20px", display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button onClick={() => setShowReceipt(false)} style={{ padding: "9px 18px", border: "1.5px solid #e2e8f0", borderRadius: 10, background: "white", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", color: "#64748b" }}>Close</button>
              <button onClick={() => window.print()} style={{ padding: "9px 18px", background: "#0ea5e9", color: "white", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}>
                <SvgIcon icon={Icons.printer} size={15} color="white" /> Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── INVENTORY ────────────────────────────────────────────────────────────────
const Inventory = ({ medicines, setMedicines, addNotif, suppliers }) => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({});

  const filtered = medicines.filter(m => {
    const ms = m.name.toLowerCase().includes(search.toLowerCase()) || m.barcode.includes(search);
    if (filter === "low") return ms && m.stock <= m.minStock;
    if (filter === "expiring") return ms && getDaysToExpiry(m.expiryDate) <= 90;
    if (filter === "out") return ms && m.stock === 0;
    return ms;
  });

  const categories = ["Analgesic","Antibiotic","Antidiabetic","Cardiovascular","Antacid","Antihistamine","Supplement","Other"];
  const units = ["Tablet","Capsule","Vial","Syrup","Injection","Cream","Drop","Inhaler"];

  const openAdd = () => { setEditItem(null); setForm({ name:"",generic:"",category:"Analgesic",barcode:"",supplier: suppliers[0]?.id||"",purchasePrice:"",sellingPrice:"",stock:"",minStock:20,expiryDate:"",batch:"",manufacturer:"",unit:"Tablet" }); setShowModal(true); };
  const openEdit = (med) => { setEditItem(med); setForm({...med}); setShowModal(true); };
  const handleDelete = (id) => { if (window.confirm("Delete this medicine?")) { setMedicines(prev=>prev.filter(m=>m.id!==id)); addNotif("success","Deleted","Medicine removed"); } };
  const handleSave = () => {
    if (!form.name||!form.sellingPrice) { addNotif("error","Validation","Name and price required"); return; }
    if (editItem) { setMedicines(prev=>prev.map(m=>m.id===editItem.id?{...m,...form,purchasePrice:+form.purchasePrice,sellingPrice:+form.sellingPrice,stock:+form.stock,minStock:+form.minStock}:m)); addNotif("success","Updated",`${form.name} updated`); }
    else { setMedicines(prev=>[...prev,{...form,id:"M"+generateId(),purchasePrice:+form.purchasePrice,sellingPrice:+form.sellingPrice,stock:+form.stock,minStock:+form.minStock}]); addNotif("success","Added",`${form.name} added`); }
    setShowModal(false);
  };

  const inp = (k,l,type="text") => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display:"block",fontSize:11,fontWeight:700,color:"#64748b",marginBottom:5,textTransform:"uppercase",letterSpacing:"0.5px" }}>{l}</label>
      <input type={type} value={form[k]||""} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} style={{ width:"100%",padding:"9px 12px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:14,fontFamily:"inherit",outline:"none",boxSizing:"border-box" }} />
    </div>
  );
  const sel = (k,l,opts) => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display:"block",fontSize:11,fontWeight:700,color:"#64748b",marginBottom:5,textTransform:"uppercase",letterSpacing:"0.5px" }}>{l}</label>
      <select value={form[k]||""} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} style={{ width:"100%",padding:"9px 12px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:14,fontFamily:"inherit",outline:"none",background:"white",cursor:"pointer",boxSizing:"border-box" }}>
        {opts.map(o=>typeof o==="string"?<option key={o}>{o}</option>:<option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );

  return (
    <div style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      <div style={{ background:"white",borderRadius:16,border:"1px solid #f1f5f9",overflow:"hidden" }}>
        <div style={{ padding:"18px 20px",borderBottom:"1px solid #f1f5f9",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10 }}>
          <div style={{ fontWeight:800,fontSize:16,color:"#0f172a" }}>Medicine Inventory</div>
          <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
            <div style={{ position:"relative" }}>
              <span style={{ position:"absolute",left:10,top:"50%",transform:"translateY(-50%)" }}><SvgIcon icon={Icons.search} size={15} color="#94a3b8" /></span>
              <input style={{ padding:"8px 14px 8px 34px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:13,fontFamily:"inherit",outline:"none",width:220 }} placeholder="Search medicine..." value={search} onChange={e=>setSearch(e.target.value)} />
            </div>
            <select style={{ padding:"8px 32px 8px 12px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:13,fontFamily:"inherit",outline:"none",background:"white",cursor:"pointer" }} value={filter} onChange={e=>setFilter(e.target.value)}>
              <option value="all">All ({medicines.length})</option>
              <option value="low">Low Stock</option>
              <option value="expiring">Expiring</option>
              <option value="out">Out of Stock</option>
            </select>
            <button onClick={openAdd} style={{ padding:"8px 16px",background:"#0ea5e9",color:"white",border:"none",borderRadius:9,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6 }}>
              <SvgIcon icon={Icons.plus} size={14} color="white" /> Add Medicine
            </button>
          </div>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ background:"#f8fafc" }}>
                {["Medicine","Category","Barcode","Stock","Expiry","Buy Price","Sell Price","Status","Actions"].map(h=>(
                  <th key={h} style={{ padding:"10px 16px",textAlign:"left",fontSize:11,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:"0.8px",whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(med => {
                const days = getDaysToExpiry(med.expiryDate);
                const isLow = med.stock <= med.minStock;
                return (
                  <tr key={med.id} style={{ borderBottom:"1px solid #f8fafc" }} onMouseEnter={e=>e.currentTarget.style.background="#fafcff"} onMouseLeave={e=>e.currentTarget.style.background="white"}>
                    <td style={{ padding:"12px 16px" }}><div style={{ fontWeight:700,fontSize:13,color:"#0f172a" }}>{med.name}</div><div style={{ fontSize:11,color:"#94a3b8" }}>{med.generic} · {med.unit}</div></td>
                    <td style={{ padding:"12px 16px" }}><span style={{ background:"#e0f2fe",color:"#0369a1",padding:"2px 9px",borderRadius:20,fontSize:11,fontWeight:600 }}>{med.category}</span></td>
                    <td style={{ padding:"12px 16px",fontFamily:"monospace",fontSize:11,color:"#94a3b8" }}>{med.barcode}</td>
                    <td style={{ padding:"12px 16px" }}><div style={{ fontWeight:700,color:isLow?"#ef4444":"#0f172a" }}>{med.stock}</div><div style={{ fontSize:11,color:"#c4cdd6" }}>Min:{med.minStock}</div></td>
                    <td style={{ padding:"12px 16px" }}><div style={{ fontSize:13 }}>{dateStr(med.expiryDate)}</div><div style={{ fontSize:11,color:days<=30?"#ef4444":days<=90?"#f59e0b":"#94a3b8" }}>{days>0?`${days}d`:"EXPIRED"}</div></td>
                    <td style={{ padding:"12px 16px",fontWeight:600 }}>{currency(med.purchasePrice)}</td>
                    <td style={{ padding:"12px 16px",fontWeight:800,color:"#0ea5e9" }}>{currency(med.sellingPrice)}</td>
                    <td style={{ padding:"12px 16px" }}><span style={{ background:med.stock===0?"#fee2e2":isLow?"#fef3c7":"#dcfce7",color:med.stock===0?"#991b1b":isLow?"#92400e":"#166534",padding:"2px 9px",borderRadius:20,fontSize:11,fontWeight:700 }}>{med.stock===0?"Out":isLow?"Low":"OK"}</span></td>
                    <td style={{ padding:"12px 16px" }}>
                      <div style={{ display:"flex",gap:4 }}>
                        <button onClick={()=>openEdit(med)} style={{ width:30,height:30,borderRadius:8,border:"1.5px solid #e2e8f0",background:"white",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}><SvgIcon icon={Icons.edit} size={13} color="#64748b" /></button>
                        <button onClick={()=>handleDelete(med.id)} style={{ width:30,height:30,borderRadius:8,border:"1.5px solid #fee2e2",background:"#fff5f5",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}><SvgIcon icon={Icons.trash} size={13} color="#ef4444" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.45)",backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:20 }}>
          <div style={{ background:"white",borderRadius:20,width:"100%",maxWidth:640,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ padding:"20px 24px 0",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <span style={{ fontWeight:800,fontSize:18 }}>{editItem?"Edit Medicine":"Add New Medicine"}</span>
              <button onClick={()=>setShowModal(false)} style={{ background:"none",border:"none",cursor:"pointer",fontSize:20,color:"#94a3b8" }}>✕</button>
            </div>
            <div style={{ padding:"20px 24px" }}>
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 16px" }}>
                {inp("name","Medicine Name *")}
                {inp("generic","Generic Name")}
                {sel("category","Category",categories)}
                {sel("unit","Unit",units)}
                {inp("barcode","Barcode")}
                {inp("manufacturer","Manufacturer")}
                {inp("purchasePrice","Purchase Price (৳)","number")}
                {inp("sellingPrice","Selling Price (৳) *","number")}
                {inp("stock","Stock Quantity","number")}
                {inp("minStock","Min Stock Alert","number")}
                {inp("batch","Batch Number")}
                {inp("expiryDate","Expiry Date","date")}
                {sel("supplier","Supplier",suppliers.map(s=>({value:s.id,label:s.name})))}
              </div>
            </div>
            <div style={{ padding:"0 24px 20px",display:"flex",gap:10,justifyContent:"flex-end" }}>
              <button onClick={()=>setShowModal(false)} style={{ padding:"9px 20px",border:"1.5px solid #e2e8f0",borderRadius:10,background:"white",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#64748b" }}>Cancel</button>
              <button onClick={handleSave} style={{ padding:"9px 20px",background:"#0ea5e9",color:"white",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>{editItem?"Update":"Add"} Medicine</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── SUPPLIERS ────────────────────────────────────────────────────────────────
const Suppliers = ({ suppliers, setSuppliers, addNotif }) => {
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({});
  const openAdd = () => { setEditItem(null); setForm({name:"",contact:"",phone:"",email:"",address:"",balance:0}); setShowModal(true); };
  const openEdit = s => { setEditItem(s); setForm({...s}); setShowModal(true); };
  const handleSave = () => {
    if (!form.name) { addNotif("error","Validation","Name required"); return; }
    if (editItem) { setSuppliers(prev=>prev.map(s=>s.id===editItem.id?{...s,...form}:s)); addNotif("success","Updated","Supplier updated"); }
    else { setSuppliers(prev=>[...prev,{...form,id:"S"+generateId(),totalPurchases:0,balance:+form.balance||0}]); addNotif("success","Added",`${form.name} added`); }
    setShowModal(false);
  };
  return (
    <div style={{ padding:24,overflowY:"auto",flex:1 }}>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:22 }}>
        {[{l:"Total Suppliers",v:suppliers.length,c:"#0ea5e9",bg:"#e0f2fe"},{l:"Total Purchased",v:currency(suppliers.reduce((s,x)=>s+x.totalPurchases,0)),c:"#10b981",bg:"#dcfce7"},{l:"Outstanding",v:currency(suppliers.reduce((s,x)=>s+x.balance,0)),c:"#f59e0b",bg:"#fef3c7"}].map((s,i)=>(
          <div key={i} style={{ background:"white",borderRadius:16,padding:20,border:"1px solid #f1f5f9" }}>
            <div style={{ width:44,height:44,borderRadius:12,background:s.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12 }}>
              <SvgIcon icon={Icons.suppliers} size={22} color={s.c} />
            </div>
            <div style={{ fontSize:24,fontWeight:800,color:"#0f172a" }}>{s.v}</div>
            <div style={{ fontSize:13,color:"#94a3b8" }}>{s.l}</div>
          </div>
        ))}
      </div>
      <div style={{ background:"white",borderRadius:16,border:"1px solid #f1f5f9",overflow:"hidden" }}>
        <div style={{ padding:"18px 20px",borderBottom:"1px solid #f1f5f9",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <span style={{ fontWeight:800,fontSize:16 }}>Suppliers</span>
          <button onClick={openAdd} style={{ padding:"8px 16px",background:"#0ea5e9",color:"white",border:"none",borderRadius:9,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6 }}><SvgIcon icon={Icons.plus} size={14} color="white"/>Add Supplier</button>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse" }}>
            <thead><tr style={{ background:"#f8fafc" }}>{["Supplier","Contact","Phone","Email","Total Purchases","Balance Due","Actions"].map(h=><th key={h} style={{ padding:"10px 16px",textAlign:"left",fontSize:11,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:"0.8px",whiteSpace:"nowrap" }}>{h}</th>)}</tr></thead>
            <tbody>
              {suppliers.map(s=>(
                <tr key={s.id} style={{ borderBottom:"1px solid #f8fafc" }} onMouseEnter={e=>e.currentTarget.style.background="#fafcff"} onMouseLeave={e=>e.currentTarget.style.background="white"}>
                  <td style={{ padding:"12px 16px" }}><div style={{ fontWeight:700,fontSize:13 }}>{s.name}</div><div style={{ fontSize:11,color:"#94a3b8" }}>{s.address}</div></td>
                  <td style={{ padding:"12px 16px",fontSize:13 }}>{s.contact}</td>
                  <td style={{ padding:"12px 16px",fontSize:13 }}>{s.phone}</td>
                  <td style={{ padding:"12px 16px",fontSize:13,color:"#0ea5e9" }}>{s.email}</td>
                  <td style={{ padding:"12px 16px",fontWeight:700 }}>{currency(s.totalPurchases)}</td>
                  <td style={{ padding:"12px 16px" }}><span style={{ background:s.balance>0?"#fef3c7":"#dcfce7",color:s.balance>0?"#92400e":"#166534",padding:"2px 9px",borderRadius:20,fontSize:11,fontWeight:700 }}>{s.balance>0?currency(s.balance):"Cleared"}</span></td>
                  <td style={{ padding:"12px 16px" }}><button onClick={()=>openEdit(s)} style={{ width:30,height:30,borderRadius:8,border:"1.5px solid #e2e8f0",background:"white",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}><SvgIcon icon={Icons.edit} size={13} color="#64748b"/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showModal && (
        <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.45)",backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:20 }}>
          <div style={{ background:"white",borderRadius:20,width:"100%",maxWidth:480,boxShadow:"0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ padding:"20px 24px 0",display:"flex",justifyContent:"space-between",alignItems:"center" }}><span style={{ fontWeight:800,fontSize:18 }}>{editItem?"Edit":"Add"} Supplier</span><button onClick={()=>setShowModal(false)} style={{ background:"none",border:"none",cursor:"pointer",fontSize:20,color:"#94a3b8" }}>✕</button></div>
            <div style={{ padding:"20px 24px" }}>
              {[["name","Company Name *"],["contact","Contact Person"],["phone","Phone"],["email","Email"],["address","Address"],["balance","Balance Due (৳)"]].map(([k,l])=>(
                <div key={k} style={{ marginBottom:13 }}>
                  <label style={{ display:"block",fontSize:11,fontWeight:700,color:"#64748b",marginBottom:5,textTransform:"uppercase",letterSpacing:"0.5px" }}>{l}</label>
                  <input value={form[k]||""} type={k==="balance"?"number":"text"} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} style={{ width:"100%",padding:"9px 12px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:14,fontFamily:"inherit",outline:"none",boxSizing:"border-box" }} />
                </div>
              ))}
            </div>
            <div style={{ padding:"0 24px 20px",display:"flex",gap:10,justifyContent:"flex-end" }}>
              <button onClick={()=>setShowModal(false)} style={{ padding:"9px 20px",border:"1.5px solid #e2e8f0",borderRadius:10,background:"white",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#64748b" }}>Cancel</button>
              <button onClick={handleSave} style={{ padding:"9px 20px",background:"#0ea5e9",color:"white",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>{editItem?"Update":"Add"} Supplier</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── CUSTOMERS ────────────────────────────────────────────────────────────────
const Customers = ({ customers, setCustomers, addNotif }) => {
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({});
  const filtered = customers.filter(c=>c.name.toLowerCase().includes(search.toLowerCase())||c.phone.includes(search));
  const handleSave = () => {
    if (!form.name||!form.phone) { addNotif("error","Validation","Name and phone required"); return; }
    setCustomers(prev=>[...prev,{...form,id:"C"+generateId(),totalPurchases:0,visits:0,loyaltyPoints:0}]);
    addNotif("success","Added",`${form.name} added`); setShowModal(false);
  };
  return (
    <div style={{ padding:24,overflowY:"auto",flex:1 }}>
      <div style={{ background:"white",borderRadius:16,border:"1px solid #f1f5f9",overflow:"hidden" }}>
        <div style={{ padding:"18px 20px",borderBottom:"1px solid #f1f5f9",display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10 }}>
          <span style={{ fontWeight:800,fontSize:16 }}>Customers</span>
          <div style={{ display:"flex",gap:8 }}>
            <div style={{ position:"relative" }}>
              <span style={{ position:"absolute",left:10,top:"50%",transform:"translateY(-50%)" }}><SvgIcon icon={Icons.search} size={15} color="#94a3b8"/></span>
              <input style={{ padding:"8px 14px 8px 34px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:13,fontFamily:"inherit",outline:"none",width:200 }} placeholder="Search customers..." value={search} onChange={e=>setSearch(e.target.value)} />
            </div>
            <button onClick={()=>{setForm({name:"",phone:"",email:"",address:""});setShowModal(true);}} style={{ padding:"8px 16px",background:"#0ea5e9",color:"white",border:"none",borderRadius:9,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6 }}><SvgIcon icon={Icons.plus} size={14} color="white"/>Add Customer</button>
          </div>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse" }}>
            <thead><tr style={{ background:"#f8fafc" }}>{["Customer","Phone","Email","Total Purchases","Visits","Loyalty","Tier"].map(h=><th key={h} style={{ padding:"10px 16px",textAlign:"left",fontSize:11,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:"0.8px" }}>{h}</th>)}</tr></thead>
            <tbody>
              {filtered.map(c=>(
                <tr key={c.id} style={{ borderBottom:"1px solid #f8fafc" }} onMouseEnter={e=>e.currentTarget.style.background="#fafcff"} onMouseLeave={e=>e.currentTarget.style.background="white"}>
                  <td style={{ padding:"12px 16px" }}><div style={{ fontWeight:700,fontSize:13 }}>{c.name}</div><div style={{ fontSize:11,color:"#94a3b8" }}>{c.address}</div></td>
                  <td style={{ padding:"12px 16px",fontSize:13 }}>{c.phone}</td>
                  <td style={{ padding:"12px 16px",fontSize:13,color:"#0ea5e9" }}>{c.email}</td>
                  <td style={{ padding:"12px 16px",fontWeight:700 }}>{currency(c.totalPurchases)}</td>
                  <td style={{ padding:"12px 16px" }}>{c.visits}</td>
                  <td style={{ padding:"12px 16px",fontWeight:700,color:"#8b5cf6" }}>{c.loyaltyPoints} pts</td>
                  <td style={{ padding:"12px 16px" }}><span style={{ background:c.loyaltyPoints>=200?"#ede9fe":c.loyaltyPoints>=100?"#e0f2fe":"#dcfce7",color:c.loyaltyPoints>=200?"#5b21b6":c.loyaltyPoints>=100?"#075985":"#166534",padding:"2px 9px",borderRadius:20,fontSize:11,fontWeight:700 }}>{c.loyaltyPoints>=200?"Gold":c.loyaltyPoints>=100?"Silver":"Bronze"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showModal && (
        <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.45)",backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:20 }}>
          <div style={{ background:"white",borderRadius:20,width:"100%",maxWidth:440,boxShadow:"0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ padding:"20px 24px 0",display:"flex",justifyContent:"space-between",alignItems:"center" }}><span style={{ fontWeight:800,fontSize:18 }}>Add Customer</span><button onClick={()=>setShowModal(false)} style={{ background:"none",border:"none",cursor:"pointer",fontSize:20,color:"#94a3b8" }}>✕</button></div>
            <div style={{ padding:"20px 24px" }}>
              {[["name","Full Name *"],["phone","Phone *"],["email","Email"],["address","Address"]].map(([k,l])=>(
                <div key={k} style={{ marginBottom:13 }}>
                  <label style={{ display:"block",fontSize:11,fontWeight:700,color:"#64748b",marginBottom:5,textTransform:"uppercase",letterSpacing:"0.5px" }}>{l}</label>
                  <input value={form[k]||""} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} style={{ width:"100%",padding:"9px 12px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:14,fontFamily:"inherit",outline:"none",boxSizing:"border-box" }} />
                </div>
              ))}
            </div>
            <div style={{ padding:"0 24px 20px",display:"flex",gap:10,justifyContent:"flex-end" }}>
              <button onClick={()=>setShowModal(false)} style={{ padding:"9px 20px",border:"1.5px solid #e2e8f0",borderRadius:10,background:"white",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#64748b" }}>Cancel</button>
              <button onClick={handleSave} style={{ padding:"9px 20px",background:"#0ea5e9",color:"white",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>Add Customer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── REPORTS ──────────────────────────────────────────────────────────────────
const Reports = ({ medicines }) => {
  const [period, setPeriod] = useState("30");
  const data = SALES_DATA.slice(-parseInt(period));
  const maxAmt = Math.max(...data.map(d=>d.amount));
  const totalRevenue = data.reduce((s,d)=>s+d.amount,0);
  const totalInvoices = data.reduce((s,d)=>s+d.invoices,0);
  const avgOrder = totalRevenue/(totalInvoices||1);
  const lowStock = medicines.filter(m=>m.stock<=m.minStock);
  const expiring = medicines.filter(m=>getDaysToExpiry(m.expiryDate)<=90&&getDaysToExpiry(m.expiryDate)>0);
  const catDist = MOCK_MEDICINES.reduce((acc,m)=>{acc[m.category]=(acc[m.category]||0)+1;return acc;},{});

  return (
    <div style={{ padding:24,overflowY:"auto",flex:1 }}>
      <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:20,flexWrap:"wrap" }}>
        <div style={{ fontWeight:800,fontSize:18,color:"#0f172a",flex:1 }}>Analytics & Reports</div>
        <div style={{ display:"flex",gap:8 }}>
          {["7","14","30"].map(p=>(
            <button key={p} onClick={()=>setPeriod(p)} style={{ padding:"7px 14px",background:period===p?"#0ea5e9":"white",color:period===p?"white":"#64748b",border:`1.5px solid ${period===p?"#0ea5e9":"#e2e8f0"}`,borderRadius:9,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>Last {p}d</button>
          ))}
        </div>
        <button style={{ padding:"7px 14px",background:"white",color:"#64748b",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6 }}><SvgIcon icon={Icons.download} size={14} color="#64748b"/>Export PDF</button>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:20 }}>
        {[{l:"Total Revenue",v:currency(totalRevenue),c:"#0ea5e9",bg:"#e0f2fe"},{l:"Total Invoices",v:totalInvoices,c:"#10b981",bg:"#dcfce7"},{l:"Avg Order",v:currency(avgOrder),c:"#8b5cf6",bg:"#ede9fe"},{l:"Daily Avg",v:currency(totalRevenue/parseInt(period)),c:"#f59e0b",bg:"#fef3c7"}].map((s,i)=>(
          <div key={i} style={{ background:"white",borderRadius:16,padding:20,border:"1px solid #f1f5f9" }}>
            <div style={{ width:44,height:44,borderRadius:12,background:s.bg,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12 }}>
              <SvgIcon icon={Icons.reports} size={22} color={s.c}/>
            </div>
            <div style={{ fontSize:22,fontWeight:800,color:"#0f172a" }}>{s.v}</div>
            <div style={{ fontSize:13,color:"#94a3b8" }}>{s.l}</div>
          </div>
        ))}
      </div>

      <div style={{ background:"white",borderRadius:16,padding:20,border:"1px solid #f1f5f9",marginBottom:16 }}>
        <div style={{ fontWeight:700,fontSize:15,marginBottom:16 }}>Revenue Trend</div>
        <div style={{ display:"flex",alignItems:"flex-end",gap:3,height:140 }}>
          {data.map((d,i)=><div key={i} title={`${d.date}: ${currency(d.amount)}`} style={{ flex:1,height:`${(d.amount/maxAmt)*130}px`,minHeight:4,background:"linear-gradient(to top, #0ea5e9, #38bdf8)",borderRadius:"3px 3px 0 0",cursor:"pointer",transition:"opacity 0.2s" }} onMouseEnter={e=>e.target.style.opacity="0.75"} onMouseLeave={e=>e.target.style.opacity="1"} />)}
        </div>
        <div style={{ display:"flex",justifyContent:"space-between",marginTop:8,fontSize:11,color:"#94a3b8" }}>
          <span>{data[0]?.date}</span><span>{data[data.length-1]?.date}</span>
        </div>
      </div>

      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16 }}>
        {[
          { title:"Low Stock", badge:`${lowStock.length}`, bBg:"#fee2e2", bC:"#991b1b", items:lowStock.slice(0,6).map(m=>({name:m.name,label:m.stock+" left",labelBg:"#fee2e2",labelC:"#991b1b"})) },
          { title:"Expiry Alert", badge:`${expiring.length}`, bBg:"#fef3c7", bC:"#92400e", items:expiring.slice(0,6).map(m=>({name:m.name,label:getDaysToExpiry(m.expiryDate)+"d",labelBg:"#fef3c7",labelC:"#92400e"})) },
          { title:"By Category", badge:null, items:Object.entries(catDist).map(([cat,cnt])=>({name:cat,label:cnt,bar:cnt/MOCK_MEDICINES.length})) },
        ].map((card,ci)=>(
          <div key={ci} style={{ background:"white",borderRadius:16,padding:20,border:"1px solid #f1f5f9" }}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14 }}>
              <div style={{ fontWeight:700,fontSize:15 }}>{card.title}</div>
              {card.badge!==null&&<span style={{ background:ci===0?"#fee2e2":"#fef3c7",color:ci===0?"#991b1b":"#92400e",padding:"2px 9px",borderRadius:20,fontSize:11,fontWeight:700 }}>{card.badge}</span>}
            </div>
            {card.items.length===0?<p style={{ color:"#94a3b8",fontSize:13 }}>All good ✓</p>:card.items.map((item,ii)=>(
              <div key={ii} style={{ marginBottom:ci===2?10:0,padding:ci!==2?"9px 0":"0",borderBottom:ci!==2?"1px solid #f8fafc":"none",display:ci!==2?"flex":"block",justifyContent:"space-between",alignItems:"center" }}>
                <div style={{ fontWeight:600,fontSize:13,color:"#334155",marginBottom:ci===2?4:0 }}>{item.name}</div>
                {ci===2?(<><div style={{ display:"flex",justifyContent:"space-between",marginBottom:3 }}><span style={{ fontSize:11,color:"#94a3b8" }}>{item.label} items</span></div><div style={{ height:5,background:"#f1f5f9",borderRadius:3 }}><div style={{ height:"100%",width:`${item.bar*100}%`,background:"#0ea5e9",borderRadius:3 }}/></div></>):(
                  <span style={{ background:item.labelBg,color:item.labelC,padding:"2px 8px",borderRadius:8,fontSize:11,fontWeight:700 }}>{item.label}</span>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── PURCHASES ────────────────────────────────────────────────────────────────
const Purchases = ({ medicines, setMedicines, suppliers, addNotif }) => {
  const [orders, setOrders] = useState([
    { id:"PO-001",supplier:"S001",date:fmt(new Date()),status:"received",items:[{medicineId:"M001",qty:100,purchasePrice:2.5}],total:250 },
    { id:"PO-002",supplier:"S002",date:fmt(new Date(Date.now()-3*86400000)),status:"pending",items:[{medicineId:"M002",qty:50,purchasePrice:8.0}],total:400 },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ supplier:"",items:[{medicineId:"",qty:1,purchasePrice:0}] });
  const addItem = () => setForm(p=>({...p,items:[...p.items,{medicineId:"",qty:1,purchasePrice:0}]}));
  const updateItem = (i,f,v) => setForm(p=>{const items=[...p.items];items[i][f]=v;return{...p,items};});
  const total = form.items.reduce((s,i)=>s+(i.qty*i.purchasePrice),0);
  const handleCreate = () => {
    const po={id:`PO-${generateId()}`,supplier:form.supplier,date:fmt(new Date()),status:"pending",items:form.items,total};
    setOrders(prev=>[po,...prev]); addNotif("success","PO Created",`${po.id} created`); setShowModal(false);
  };
  const receiveOrder = id => {
    setOrders(prev=>prev.map(o=>o.id===id?{...o,status:"received"}:o));
    const order=orders.find(o=>o.id===id);
    if(order){setMedicines(prev=>prev.map(m=>{const item=order.items.find(i=>i.medicineId===m.id);return item?{...m,stock:m.stock+item.qty}:m;}));}
    addNotif("success","Stock Updated","Quantities updated");
  };
  return (
    <div style={{ padding:24,overflowY:"auto",flex:1 }}>
      <div style={{ background:"white",borderRadius:16,border:"1px solid #f1f5f9",overflow:"hidden" }}>
        <div style={{ padding:"18px 20px",borderBottom:"1px solid #f1f5f9",display:"flex",justifyContent:"space-between",alignItems:"center" }}>
          <span style={{ fontWeight:800,fontSize:16 }}>Purchase Orders</span>
          <button onClick={()=>setShowModal(true)} style={{ padding:"8px 16px",background:"#0ea5e9",color:"white",border:"none",borderRadius:9,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6 }}><SvgIcon icon={Icons.plus} size={14} color="white"/>New PO</button>
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%",borderCollapse:"collapse" }}>
            <thead><tr style={{ background:"#f8fafc" }}>{["PO Number","Supplier","Date","Items","Total","Status","Action"].map(h=><th key={h} style={{ padding:"10px 16px",textAlign:"left",fontSize:11,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:"0.8px",whiteSpace:"nowrap" }}>{h}</th>)}</tr></thead>
            <tbody>
              {orders.map(o=>(
                <tr key={o.id} style={{ borderBottom:"1px solid #f8fafc" }} onMouseEnter={e=>e.currentTarget.style.background="#fafcff"} onMouseLeave={e=>e.currentTarget.style.background="white"}>
                  <td style={{ padding:"12px 16px",fontFamily:"monospace",fontWeight:700 }}>{o.id}</td>
                  <td style={{ padding:"12px 16px",fontSize:13 }}>{suppliers.find(s=>s.id===o.supplier)?.name||o.supplier}</td>
                  <td style={{ padding:"12px 16px",fontSize:13 }}>{dateStr(o.date)}</td>
                  <td style={{ padding:"12px 16px",fontSize:13 }}>{o.items.length} items</td>
                  <td style={{ padding:"12px 16px",fontWeight:700 }}>{currency(o.total)}</td>
                  <td style={{ padding:"12px 16px" }}><span style={{ background:o.status==="received"?"#dcfce7":"#fef3c7",color:o.status==="received"?"#166534":"#92400e",padding:"2px 9px",borderRadius:20,fontSize:11,fontWeight:700,textTransform:"capitalize" }}>{o.status}</span></td>
                  <td style={{ padding:"12px 16px" }}>
                    {o.status==="pending"?<button onClick={()=>receiveOrder(o.id)} style={{ padding:"6px 14px",background:"#10b981",color:"white",border:"none",borderRadius:8,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>✓ Receive</button>:<span style={{ fontSize:12,color:"#10b981",fontWeight:700 }}>✓ Done</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showModal&&(
        <div style={{ position:"fixed",inset:0,background:"rgba(15,23,42,0.45)",backdropFilter:"blur(4px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:20 }}>
          <div style={{ background:"white",borderRadius:20,width:"100%",maxWidth:580,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 20px 60px rgba(0,0,0,0.2)" }}>
            <div style={{ padding:"20px 24px 0",display:"flex",justifyContent:"space-between",alignItems:"center" }}><span style={{ fontWeight:800,fontSize:18 }}>New Purchase Order</span><button onClick={()=>setShowModal(false)} style={{ background:"none",border:"none",cursor:"pointer",fontSize:20,color:"#94a3b8" }}>✕</button></div>
            <div style={{ padding:"20px 24px" }}>
              <div style={{ marginBottom:16 }}>
                <label style={{ display:"block",fontSize:11,fontWeight:700,color:"#64748b",marginBottom:5,textTransform:"uppercase",letterSpacing:"0.5px" }}>Supplier</label>
                <select value={form.supplier} onChange={e=>setForm(p=>({...p,supplier:e.target.value}))} style={{ width:"100%",padding:"9px 12px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:14,fontFamily:"inherit",outline:"none",background:"white",cursor:"pointer",boxSizing:"border-box" }}>
                  <option value="">Select Supplier</option>
                  {suppliers.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div style={{ fontWeight:700,fontSize:13,marginBottom:10,color:"#334155" }}>Order Items</div>
              {form.items.map((item,i)=>(
                <div key={i} style={{ display:"grid",gridTemplateColumns:"1fr 80px 100px",gap:10,marginBottom:10 }}>
                  <select value={item.medicineId} onChange={e=>updateItem(i,"medicineId",e.target.value)} style={{ padding:"8px 12px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:13,fontFamily:"inherit",outline:"none",background:"white",cursor:"pointer" }}><option value="">Select Medicine</option>{medicines.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select>
                  <input type="number" placeholder="Qty" value={item.qty} onChange={e=>updateItem(i,"qty",+e.target.value)} style={{ padding:"8px 10px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:13,fontFamily:"inherit",outline:"none",textAlign:"center",boxSizing:"border-box" }} />
                  <input type="number" placeholder="Price" value={item.purchasePrice} onChange={e=>updateItem(i,"purchasePrice",+e.target.value)} style={{ padding:"8px 10px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:13,fontFamily:"inherit",outline:"none",boxSizing:"border-box" }} />
                </div>
              ))}
              <button onClick={addItem} style={{ padding:"7px 14px",border:"1.5px solid #e2e8f0",borderRadius:8,background:"white",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#64748b" }}>+ Add Item</button>
              <div style={{ marginTop:16,padding:"12px 16px",background:"#f8fafc",borderRadius:10,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                <span style={{ fontWeight:700 }}>Total</span>
                <span style={{ fontWeight:800,fontSize:20,color:"#0ea5e9" }}>{currency(total)}</span>
              </div>
            </div>
            <div style={{ padding:"0 24px 20px",display:"flex",gap:10,justifyContent:"flex-end" }}>
              <button onClick={()=>setShowModal(false)} style={{ padding:"9px 20px",border:"1.5px solid #e2e8f0",borderRadius:10,background:"white",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",color:"#64748b" }}>Cancel</button>
              <button onClick={handleCreate} style={{ padding:"9px 20px",background:"#0ea5e9",color:"white",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>Create PO</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── SETTINGS ─────────────────────────────────────────────────────────────────
const Settings = ({ addNotif }) => {
  const [info, setInfo] = useState({...PHARMACY_INFO});
  return (
    <div style={{ padding:24,overflowY:"auto",flex:1 }}>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,alignItems:"start" }}>
        <div style={{ background:"white",borderRadius:16,padding:24,border:"1px solid #f1f5f9" }}>
          <div style={{ fontWeight:800,fontSize:16,color:"#0f172a",marginBottom:20 }}>Pharmacy Information</div>
          {[["name","Pharmacy Name"],["address","Address"],["city","City"],["phone","Phone"],["email","Email"],["license","License Number"]].map(([k,l])=>(
            <div key={k} style={{ marginBottom:14 }}>
              <label style={{ display:"block",fontSize:11,fontWeight:700,color:"#64748b",marginBottom:5,textTransform:"uppercase",letterSpacing:"0.5px" }}>{l}</label>
              <input value={info[k]} onChange={e=>setInfo(p=>({...p,[k]:e.target.value}))} style={{ width:"100%",padding:"9px 12px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:14,fontFamily:"inherit",outline:"none",boxSizing:"border-box" }} />
            </div>
          ))}
          <button onClick={()=>addNotif("success","Saved","Pharmacy info updated")} style={{ padding:"10px 20px",background:"#0ea5e9",color:"white",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>Save Changes</button>
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
          <div style={{ background:"white",borderRadius:16,padding:24,border:"1px solid #f1f5f9" }}>
            <div style={{ fontWeight:800,fontSize:16,color:"#0f172a",marginBottom:20 }}>System Settings</div>
            {[["Tax/VAT Rate (%)","5"],["Low Stock Threshold","20"],["Currency Symbol","৳"],["Receipt Footer","Thank you!"]].map(([l,v])=>(
              <div key={l} style={{ marginBottom:14 }}>
                <label style={{ display:"block",fontSize:11,fontWeight:700,color:"#64748b",marginBottom:5,textTransform:"uppercase",letterSpacing:"0.5px" }}>{l}</label>
                <input defaultValue={v} style={{ width:"100%",padding:"9px 12px",border:"1.5px solid #e2e8f0",borderRadius:9,fontSize:14,fontFamily:"inherit",outline:"none",boxSizing:"border-box" }} />
              </div>
            ))}
            <button onClick={()=>addNotif("success","Saved","System settings updated")} style={{ padding:"10px 20px",background:"#0ea5e9",color:"white",border:"none",borderRadius:10,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit" }}>Save Settings</button>
          </div>
          <div style={{ background:"white",borderRadius:16,padding:24,border:"1px solid #f1f5f9" }}>
            <div style={{ fontWeight:800,fontSize:16,color:"#0f172a",marginBottom:16 }}>Users</div>
            {[{name:"Admin User",role:"Admin",email:"admin@medplus.com"},{name:"Pharmacist",role:"Pharmacist",email:"pharma@medplus.com"},{name:"Cashier",role:"Cashier",email:"cashier@medplus.com"}].map(u=>(
              <div key={u.email} style={{ display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid #f8fafc" }}>
                <div style={{ width:36,height:36,borderRadius:"50%",background:"linear-gradient(135deg,#0ea5e9,#7c3aed)",display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:700,fontSize:14,flexShrink:0 }}>{u.name[0]}</div>
                <div style={{ flex:1 }}><div style={{ fontWeight:700,fontSize:14 }}>{u.name}</div><div style={{ fontSize:12,color:"#94a3b8" }}>{u.email}</div></div>
                <span style={{ background:u.role==="Admin"?"#fee2e2":u.role==="Pharmacist"?"#e0f2fe":"#dcfce7",color:u.role==="Admin"?"#991b1b":u.role==="Pharmacist"?"#075985":"#166534",padding:"2px 9px",borderRadius:20,fontSize:11,fontWeight:700 }}>{u.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [medicines, setMedicines] = useState(MOCK_MEDICINES);
  const [suppliers, setSuppliers] = useState(MOCK_SUPPLIERS);
  const [customers, setCustomers] = useState(MOCK_CUSTOMERS);
  const [notifs, setNotifs] = useState([]);

  const addNotif = useCallback((type, title, message) => {
    const id = ++nid;
    setNotifs(prev => [...prev.slice(-3), { id, type, title, message }]);
    setTimeout(() => setNotifs(prev => prev.filter(n => n.id !== id)), 4000);
  }, []);
  const removeNotif = id => setNotifs(prev => prev.filter(n => n.id !== id));

  useEffect(() => {
    const low = medicines.filter(m => m.stock <= m.minStock);
    const exp = medicines.filter(m => getDaysToExpiry(m.expiryDate) <= 30);
    if (low.length > 0) setTimeout(() => addNotif("warning", "Low Stock Alert", `${low.length} medicines need restocking`), 800);
    if (exp.length > 0) setTimeout(() => addNotif("warning", "Expiry Alert", `${exp.length} medicines expire within 30 days`), 1600);
  }, []);

  if (!user) return <>
    <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap'); * { margin:0;padding:0;box-sizing:border-box; } body { font-family:'Plus Jakarta Sans',sans-serif; } @keyframes slideIn { from{opacity:0;transform:translateX(10px)} to{opacity:1;transform:translateX(0)} }`}</style>
    <Login onLogin={setUser} />
  </>;

  const alertCount = medicines.filter(m => m.stock <= m.minStock || getDaysToExpiry(m.expiryDate) <= 30).length;
  const pageTitles = { dashboard:"Dashboard",pos:"POS Terminal",inventory:"Inventory",purchases:"Purchases",suppliers:"Suppliers",customers:"Customers",reports:"Reports",settings:"Settings" };

  const renderPage = () => {
    switch(page) {
      case "dashboard": return <Dashboard medicines={medicines} addNotif={addNotif} />;
      case "pos": return <POSScreen medicines={medicines} setMedicines={setMedicines} addNotif={addNotif} customers={customers} />;
      case "inventory": return <Inventory medicines={medicines} setMedicines={setMedicines} addNotif={addNotif} suppliers={suppliers} />;
      case "purchases": return <Purchases medicines={medicines} setMedicines={setMedicines} suppliers={suppliers} addNotif={addNotif} />;
      case "suppliers": return <Suppliers suppliers={suppliers} setSuppliers={setSuppliers} addNotif={addNotif} />;
      case "customers": return <Customers customers={customers} setCustomers={setCustomers} addNotif={addNotif} />;
      case "reports": return <Reports medicines={medicines} />;
      case "settings": return <Settings addNotif={addNotif} />;
      default: return <Dashboard medicines={medicines} addNotif={addNotif} />;
    }
  };

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap'); * { margin:0;padding:0;box-sizing:border-box; } body { font-family:'Plus Jakarta Sans',sans-serif; background:#f0f4f8; } ::-webkit-scrollbar{width:5px;height:5px} ::-webkit-scrollbar-thumb{background:#cbd5e1;border-radius:4px} @keyframes slideIn { from{opacity:0;transform:translateX(10px)} to{opacity:1;transform:translateX(0)} } @media print { .no-print{display:none!important} }`}</style>
      <div className="no-print" style={{ display:"flex",height:"100vh",overflow:"hidden",background:"#f0f4f8" }}>
        <Sidebar page={page} setPage={setPage} user={user} onLogout={()=>setUser(null)} alertCount={alertCount} />
        <main style={{ flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0 }}>
          {/* Header */}
          <header style={{ height:64,background:"white",borderBottom:"1px solid #e2e8f0",display:"flex",alignItems:"center",padding:"0 24px",gap:16,boxShadow:"0 1px 6px rgba(0,0,0,0.04)",flexShrink:0,zIndex:10 }}>
            <h1 style={{ fontSize:18,fontWeight:800,color:"#0f172a",flex:1 }}>{pageTitles[page]}</h1>
            {page==="pos"&&<span style={{ fontSize:12,color:"#94a3b8",background:"#f8fafc",padding:"4px 12px",borderRadius:8,border:"1px solid #e2e8f0",fontFamily:"monospace" }}>F2: Search · Enter: Add · Del: Clear</span>}
            <div style={{ display:"flex",alignItems:"center",gap:10 }}>
              <div style={{ position:"relative" }}>
                <button style={{ width:38,height:38,borderRadius:10,border:"1.5px solid #e2e8f0",background:"white",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center" }}>
                  <SvgIcon icon={Icons.bell} size={18} color="#64748b" />
                  {alertCount>0&&<div style={{ width:8,height:8,background:"#ef4444",borderRadius:"50%",position:"absolute",top:6,right:6,border:"2px solid white" }} />}
                </button>
              </div>
              <div style={{ width:1,height:24,background:"#e2e8f0" }} />
              <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                <div style={{ width:32,height:32,borderRadius:"50%",background:"linear-gradient(135deg,#0ea5e9,#7c3aed)",display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontWeight:700,fontSize:13 }}>{user.name[0]}</div>
                <span style={{ fontSize:13,fontWeight:700,color:"#0f172a" }}>{user.name}</span>
              </div>
            </div>
          </header>
          <div style={{ flex:1,overflow:"hidden",display:"flex",flexDirection:"column" }}>
            {renderPage()}
          </div>
        </main>
      </div>
      <NotifSystem notifs={notifs} remove={removeNotif} />
    </>
  );
}
