import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  makeStyles,
  Spinner,
  Text,
  Title2,
  Title3,
} from "@fluentui/react-components";
import {
  AlertRegular,
  CheckmarkCircleRegular,
  ClockRegular,
  GlobeRegular,
  PlugConnectedRegular,
  ArrowClockwiseRegular,
} from "@fluentui/react-icons";
import { getHealth, type HealthResult } from "../api/client";
import { DevStateControl, type DemoState } from "../components/DevStateControl";

const useStyles = makeStyles({
  stack: { display: "flex", flexDirection: "column", gap: "20px" },
  card: { borderRadius: "12px" },
  title: { display: "flex", alignItems: "center", gap: "9px" },
  service: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", padding: "16px 0", borderTop: "1px solid #e6ebf2" },
  serviceInfo: { display: "flex", alignItems: "center", gap: "13px" },
  serviceIcon: { display: "grid", placeItems: "center", width: "40px", height: "40px", borderRadius: "10px", color: "#155eef", backgroundColor: "#eff4ff" },
  detail: { display: "block", color: "#667085", marginTop: "3px" },
  error: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "14px", padding: "16px", border: "1px solid #fecaca", borderRadius: "10px", backgroundColor: "#fef2f2", color: "#991b1b" },
  statePanel: { minHeight: "150px", display: "grid", placeItems: "center", textAlign: "center", padding: "24px" },
});

const startingHealth: HealthResult = {
  status: "Degraded",
  services: [
    { name: "On-device URL checks", state: "Operational", detail: "URL structure checks run in your browser without opening the destination." },
    { name: "URL Analysis API", state: "Unavailable", detail: "Checking API availability…" },
    { name: "Reputation provider", state: "Unavailable", detail: "External reputation status has not been checked yet." },
  ],
};

export function StatusPage() {
  const styles = useStyles();
  const [health, setHealth] = useState<HealthResult>(startingHealth);
  const [viewState, setViewState] = useState<DemoState>("loading");

  async function refresh() {
    setViewState("loading");
    try {
      setHealth(await getHealth());
      setViewState("data");
    } catch {
      setViewState("error");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <div className={styles.stack}>
      <Card className={styles.card}>
        <CardHeader
          header={<Title2 className={styles.title}><PlugConnectedRegular /> API Status</Title2>}
          action={<Badge appearance="tint" color={health.status === "Operational" ? "success" : "warning"}>{health.status}</Badge>}
        />
        <div className="card-body">
          {viewState === "error" && (
            <div className={styles.error} role="alert">
              <span><AlertRegular /> Service status could not be retrieved. Try again shortly.</span>
              <Button appearance="secondary" icon={<ArrowClockwiseRegular />} onClick={refresh}>Retry</Button>
            </div>
          )}
          {viewState === "loading" && <div className={styles.statePanel}><Spinner label="Refreshing service status…" /></div>}
          {viewState === "empty" && <div className={styles.statePanel}><div><ClockRegular fontSize={28} /><Title3>No service records</Title3><Text>No health records are available right now.</Text></div></div>}
          {viewState === "data" && (
            <>
              {health.services.some((service) => service.state !== "Operational") && (
                <div className={styles.error} role="status">
                  <span><AlertRegular /> Some network services are unavailable; on-device URL checks remain active.</span>
                  <Button appearance="secondary" icon={<ArrowClockwiseRegular />} onClick={refresh}>Retry</Button>
                </div>
              )}
            </>
          )}
        </div>
      </Card>
      <DevStateControl value={viewState} onChange={setViewState} />
      {viewState === "data" && (
        <Card className={styles.card}>
          <CardHeader
            header={<Title3 className={styles.title}><GlobeRegular /> Service health</Title3>}
            action={<Badge appearance="tint" color="informative">Current status</Badge>}
          />
          <div className="card-body" role="list" aria-label="Service status records">
            {health.services.map((service) => (
              <article className={styles.service} role="listitem" key={service.name}>
                <div className={styles.serviceInfo}>
                  <span className={styles.serviceIcon}>
                    {service.state === "Operational" ? <CheckmarkCircleRegular /> : <AlertRegular />}
                  </span>
                  <div><Text weight="semibold" block>{service.name}</Text><Text className={styles.detail} size={200}>{service.detail}</Text></div>
                </div>
                <Badge
                  appearance="tint"
                  color={service.state === "Operational" ? "success" : service.state === "Unavailable" ? "danger" : "warning"}
                >
                  {service.state}
                </Badge>
              </article>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
