import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const moulds = [
  {
    code: "CARBORO",
    name: "Carboro",
    shape: "DIAMOND",
    supportsExtendedHandle: true,
  },
  {
    code: "HYBRID",
    name: "Hybrid",
    shape: null,
    supportsExtendedHandle: false,
  },
  {
    code: "ASSASSIN",
    name: "Assassin",
    shape: "ROUND",
    supportsExtendedHandle: true,
  },
  {
    code: "ROUND",
    name: "Round",
    shape: "ROUND",
    supportsExtendedHandle: false,
  },
  {
    code: "DIVA",
    name: "DIVA",
    shape: "DIAMOND",
    supportsExtendedHandle: false,
  },
  {
    code: "SPECTRUM",
    name: "Spectrum",
    shape: "TEARDROP",
    supportsExtendedHandle: false,
    notes: "Junior mould.",
  },
  {
    code: "BULL_ASSASSIN",
    name: "Bull Assassin",
    shape: null,
    supportsExtendedHandle: true,
  },
  {
    code: "ASSASSIN_2",
    name: "Assassin 2",
    shape: null,
    supportsExtendedHandle: false,
  },
  {
    code: "FUSION",
    name: "Fusion",
    shape: "ROUND",
    supportsExtendedHandle: false,
  },
  {
    code: "FLO_AIRO",
    name: "FLO Airo",
    shape: null,
    supportsExtendedHandle: false,
  },
  {
    code: "FLO_ROUND",
    name: "FLO Round",
    shape: null,
    supportsExtendedHandle: false,
  },
  {
    code: "FLO_DIAMOND",
    name: "FLO Diamond",
    shape: null,
    supportsExtendedHandle: false,
  },
  {
    code: "DIAMOND",
    name: "Diamond",
    shape: "DIAMOND",
    supportsExtendedHandle: true,
  },
  {
    code: "INFERNO",
    name: "Inferno",
    shape: "ROUND",
    supportsExtendedHandle: true,
  },
  {
    code: "STRIKE",
    name: "Strike",
    shape: "ROUND",
    supportsExtendedHandle: true,
  },
  {
    code: "V400",
    name: "V400",
    shape: "ROUND",
    supportsExtendedHandle: false,
    notes: "Junior mould.",
  },
  {
    code: "RENEGADE",
    name: "Renegade",
    shape: "ROUND",
    supportsExtendedHandle: false,
  },
  {
    code: "WINNER",
    name: "Winner",
    shape: "TEARDROP",
    supportsExtendedHandle: true,
  },
  {
    code: "3_EYE",
    name: "3 EYE",
    shape: null,
    supportsExtendedHandle: true,
  },
  {
    code: "ESBAN",
    name: "ESBAN",
    shape: "TEARDROP",
    supportsExtendedHandle: true,
  },
];

async function main() {
  const canonicalCodes = moulds.map(
    (mould) => mould.code,
  );

  await prisma.$transaction(async (tx) => {
    for (const mould of moulds) {
      await tx.mould.upsert({
        where: {
          code: mould.code,
        },
        update: {
          name: mould.name,
          shape: mould.shape,
          supportsExtendedHandle:
            mould.supportsExtendedHandle,
          measurementStatus: "PARTIAL",
          active: true,
          notes: mould.notes ?? null,
        },
        create: {
          ...mould,
          measurementStatus: "PARTIAL",
          active: true,
          notes: mould.notes ?? null,
        },
      });
    }

    const removed = await tx.mould.deleteMany({
      where: {
        code: {
          notIn: canonicalCodes,
        },
      },
    });

    console.log(
      `Seeded ${moulds.length} canonical moulds and removed ${removed.count} stale moulds.`,
    );
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
