import { describe, expect, it } from "vitest";

import { ensureCurrentEngineVersion } from "./engine-version.server";

describe("FLO DNA engine version registry", () => {
  it("registers Engine 1.1.0 in PostgreSQL", async () => {
    const engineVersion =
      await ensureCurrentEngineVersion();

    expect(engineVersion.version).toBe("1.1.0");
    expect(engineVersion.status).toBe("ACTIVE");
    expect(engineVersion.questionMatrixVersion).toBe("1.0");
    expect(engineVersion.componentDnaVersion).toBe("1.0");
    expect(engineVersion.mouldDnaVersion).toBeNull();
    expect(engineVersion.durabilityModelVersion).toBe("1.0");
    expect(engineVersion.behaviourRulesVersion).toBe("1.0");
    expect(engineVersion.alternativeModelVersion).toBe("1.0");

    console.log(
      `Registered FLO DNA Engine ${engineVersion.version} — ${engineVersion.status}`,
    );
  }, 15000);
});
