export interface PortBindingConfig {
  key: string;
  port: number;
  host: string;
  protected: boolean;
}

const LOCALHOSTS = new Set(["127.0.0.1", "localhost", "::1"]);

function normalizeHost(host: string): string {
  return host.trim().toLowerCase();
}

function isLocalHost(host: string): boolean {
  return LOCALHOSTS.has(normalizeHost(host));
}

function getBooleanEnv(name: string, fallback: boolean): boolean {
  const value = process.env[name];
  if (value === undefined) {
    return fallback;
  }
  return value.toLowerCase() === "true";
}

function getNumberEnv(name: string, fallback: number): number {
  const value = process.env[name];
  if (!value) {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function getHostEnv(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim() !== "" ? value.trim() : fallback;
}

export function getPortBindings(): PortBindingConfig[] {
  return [
    {
      key: "ROUTER_CONSOLE",
      port: getNumberEnv("ROUTER_CONSOLE_PORT", 7657),
      host: getHostEnv("ROUTER_CONSOLE_HOST", "127.0.0.1"),
      protected: true,
    },
    {
      key: "I2P_HTTP_PROXY",
      port: getNumberEnv("I2P_HTTP_PROXY_PORT", 4444),
      host: getHostEnv("I2P_HTTP_PROXY_HOST", "127.0.0.1"),
      protected: true,
    },
    {
      key: "LOCAL_EEPSITE",
      port: getNumberEnv("LOCAL_EEPSITE_PORT", 7658),
      host: getHostEnv("LOCAL_EEPSITE_HOST", "127.0.0.1"),
      protected: true,
    },
    {
      key: "I2P_CONTROL",
      port: getNumberEnv("I2P_CONTROL_PORT", 7650),
      host: getHostEnv("I2P_CONTROL_HOST", "127.0.0.1"),
      protected: true,
    },
    {
      key: "GATEWAY_API",
      port: getNumberEnv("GATEWAY_API_PORT", 8787),
      host: getHostEnv("GATEWAY_API_HOST", "127.0.0.1"),
      protected: true,
    },
    {
      key: "CONTROL_UI_DEV",
      port: getNumberEnv("CONTROL_UI_DEV_PORT", 5173),
      host: getHostEnv("CONTROL_UI_DEV_HOST", "127.0.0.1"),
      protected: true,
    },
  ];
}

export function assertProtectedPortsAreLocal(): void {
  const allowPublicBind = getBooleanEnv("ALLOW_PUBLIC_BIND", false);
  if (allowPublicBind) {
    return;
  }

  const violations = getPortBindings().filter(
    (binding) => binding.protected && !isLocalHost(binding.host)
  );

  if (violations.length > 0) {
    const details = violations
      .map((binding) => `${binding.key} ${binding.host}:${binding.port}`)
      .join(", ");
    throw new Error(
      `Protected port exposure blocked. Set ALLOW_PUBLIC_BIND=true only after explicit operator review. Violations: ${details}`
    );
  }
}

export function getGatewayBinding(): { host: string; port: number } {
  const gateway = getPortBindings().find((binding) => binding.key === "GATEWAY_API");
  if (!gateway) {
    return { host: "127.0.0.1", port: 8787 };
  }
  return { host: gateway.host, port: gateway.port };
}
