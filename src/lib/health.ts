export interface HealthStatus {
  status: "ok";
  service: string;
}

export function getHealthStatus(service = "linzer-examples-web"): HealthStatus {
  return {
    status: "ok",
    service,
  };
}
