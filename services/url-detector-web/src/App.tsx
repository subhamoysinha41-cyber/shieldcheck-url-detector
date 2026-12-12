import {
  Badge,
  FluentProvider,
  makeStyles,
  tokens,
} from "@fluentui/react-components";
import {
  AlertRegular,
  CheckmarkCircleRegular,
  SearchRegular,
  ShieldCheckmarkRegular,
} from "@fluentui/react-icons";
import { useEffect, useState } from "react";
import { NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnalyzerPage } from "./pages/AnalyzerPage";
import { MethodologyPage } from "./pages/MethodologyPage";
import { StatusPage } from "./pages/StatusPage";
import { appTheme } from "./theme";

const useStyles = makeStyles({
  app: { minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: tokens.colorNeutralBackground2 },
  header: {
    position: "sticky", top: 0, zIndex: 5, display: "flex", alignItems: "center",
    justifyContent: "space-between", gap: "16px", padding: "12px 5vw",
    backgroundColor: tokens.colorNeutralBackground1, borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    boxShadow: tokens.shadow2,
    "@media (max-width: 600px)": { padding: "calc(8px + env(safe-area-inset-top)) 16px 8px", gap: "8px" },
  },
  brand: {
    display: "flex", alignItems: "center", gap: "11px", fontWeight: 700, fontSize: "16px",
    "@media (max-width: 600px)": { fontSize: "15px", gap: "8px" },
  },
  logo: {
    width: "34px", height: "34px", display: "grid", placeItems: "center",
    borderRadius: "10px", backgroundColor: "#155EEF", color: "white",
    "@media (max-width: 600px)": { width: "32px", height: "32px" },
  },
  nav: {
    display: "flex", gap: "6px", padding: "8px 5vw",
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, overflowX: "auto",
    backgroundColor: tokens.colorNeutralBackground1,
    "@media (max-width: 600px)": {
      position: "fixed", left: "0", right: "0", bottom: "0", zIndex: 10,
      justifyContent: "space-around", gap: "2px",
      padding: "7px 8px calc(7px + env(safe-area-inset-bottom))",
      borderTop: `1px solid ${tokens.colorNeutralStroke2}`, borderBottom: "none",
      boxShadow: "0 -4px 16px rgba(15, 23, 42, .08)",
    },
  },
  link: {
    display: "inline-flex", alignItems: "center", gap: "8px", whiteSpace: "nowrap",
    borderRadius: "8px", padding: "10px 12px", color: tokens.colorNeutralForeground2,
    fontSize: "13px", fontWeight: 600, textDecorationLine: "none",
    "&:hover": { backgroundColor: tokens.colorNeutralBackground1Hover, textDecorationLine: "none" },
    "@media (max-width: 600px)": {
      flex: "1 1 0", minHeight: "44px", justifyContent: "center", gap: "5px", padding: "12px 4px", fontSize: "12px",
    },
  },
  active: { color: "#155EEF", backgroundColor: "#eaf1ff" },
  main: {
    flex: 1, width: "100%", minWidth: "0", maxWidth: "1240px", margin: "0 auto", padding: "28px 5vw 40px",
    "@media (max-width: 600px)": { padding: "20px 16px 28px" },
  },
  footer: {
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`, padding: "16px 5vw",
    display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "8px 12px",
    color: tokens.colorNeutralForeground3, fontSize: "12px",
    "@media (max-width: 600px)": { padding: "14px 16px calc(76px + env(safe-area-inset-bottom))" },
  },
});

export function App() {
  const styles = useStyles();
  const location = useLocation();
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [offlineReady, setOfflineReady] = useState(false);

  useEffect(() => {
    const updateConnection = () => setIsOnline(navigator.onLine);
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.ready.then(() => setOfflineReady(true));
    }
    return () => {
      window.removeEventListener("online", updateConnection);
      window.removeEventListener("offline", updateConnection);
    };
  }, []);

  return (
    <FluentProvider theme={appTheme} className={styles.app}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.logo}><ShieldCheckmarkRegular fontSize={20} /></span>
          <span>ShieldCheck</span>
        </div>
        <Badge
          appearance="tint"
          color={isOnline ? "success" : "warning"}
          icon={isOnline ? <CheckmarkCircleRegular /> : <AlertRegular />}
          aria-live="polite"
        >
          {isOnline ? (offlineReady ? "Online · offline ready" : "Online") : "Offline · local checks"}
        </Badge>
      </header>
      <nav aria-label="Primary navigation" className={styles.nav}>
        <NavLink end to="/" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}>
          <SearchRegular /> URL Analyzer
        </NavLink>
        <NavLink to="/methodology" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}>
          <ShieldCheckmarkRegular /> Detection Method
        </NavLink>
        <NavLink to="/status" className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ""}`}>
          <AlertRegular /> API Status
        </NavLink>
      </nav>
      <main className={styles.main}>
        <Routes location={location}>
          <Route path="/" element={<AnalyzerPage />} />
          <Route path="/methodology" element={<MethodologyPage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className={styles.footer}>
        <span>On-device URL structure checks · external services are optional</span>
        <span>Offline checks work after your first visit</span>
      </footer>
    </FluentProvider>
  );
}
