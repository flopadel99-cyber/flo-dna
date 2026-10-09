import type { Prisma } from "@prisma/client";

import prisma from "../db.server";
import { ENGINE_VERSIONS } from "./versions";

type EngineVersionDb = Pick<
  Prisma.TransactionClient,
  "engineVersion"
>;

export async function ensureCurrentEngineVersion(
  db: EngineVersionDb = prisma,
) {
  return db.engineVersion.upsert({
    where: {
      version: ENGINE_VERSIONS.engine,
    },
    update: {},
    create: {
      version: ENGINE_VERSIONS.engine,
      questionMatrixVersion:
        ENGINE_VERSIONS.questionMatrix,
      componentDnaVersion:
        ENGINE_VERSIONS.componentDna,
      mouldDnaVersion:
        ENGINE_VERSIONS.mouldDna,
      durabilityModelVersion:
        ENGINE_VERSIONS.durabilityModel,
      behaviourRulesVersion:
        ENGINE_VERSIONS.behaviourRules,
      alternativeModelVersion:
        ENGINE_VERSIONS.alternativeModel,
      status: "ACTIVE",
      notes:
        "FLO DNA Engine V1.1 deterministic production baseline.",
      activatedAt: new Date(),
    },
  });
}
