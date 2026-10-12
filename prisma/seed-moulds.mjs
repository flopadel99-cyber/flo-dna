import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const moulds = [
  // ROUND
  { code: "DRIVE", name: "Drive", shape: "ROUND" },
  { code: "V400", name: "V400", shape: "ROUND" },
  { code: "STRIKE", name: "Strike", shape: "ROUND" },
  { code: "RENEGADE", name: "Renegade", shape: "ROUND" },
  { code: "P3", name: "P3", shape: "ROUND" },
  { code: "OMEGA", name: "Omega", shape: "ROUND" },
  { code: "MOMO", name: "Momo", shape: "ROUND" },
  { code: "K8", name: "K8", shape: "ROUND" },
  { code: "INFERNO", name: "Inferno", shape: "ROUND" },
  { code: "FUSION", name: "Fusion", shape: "ROUND" },
  { code: "FLO_1_0", name: "FLO 1.0", shape: "ROUND" },

  // TEARDROP
  { code: "WINNER", name: "Winner", shape: "TEARDROP" },
  { code: "SONIC", name: "Sonic", shape: "TEARDROP" },
  { code: "RANGER", name: "Ranger", shape: "TEARDROP" },
  { code: "POTENZA", name: "Potenza", shape: "TEARDROP" },
  { code: "P1", name: "P1", shape: "TEARDROP" },
  { code: "HOSTLTY", name: "Hostlty", shape: "TEARDROP" },
  { code: "ESSNOVA", name: "Essnova", shape: "TEARDROP" },
  { code: "B_EYE", name: "B Eye", shape: "TEARDROP" },
  { code: "ASSASIN", name: "Assasin", shape: "TEARDROP" },
  { code: "ESBEN", name: "Esben", shape: "TEARDROP" },

  // DIAMOND
  { code: "METALBONE", name: "Metalbone", shape: "DIAMOND" },
  { code: "DIVA", name: "Diva", shape: "DIAMOND" },
  { code: "DIAMOND", name: "Diamond", shape: "DIAMOND" },
  { code: "CARBONO", name: "Carbono", shape: "DIAMOND" },
  { code: "ALKEMIA", name: "Alkemia", shape: "DIAMOND" },
  { code: "FLO_2_0", name: "FLO 2.0", shape: "DIAMOND" },
];

async function main() {
  for (const mould of moulds) {
    await prisma.mould.upsert({
      where: { code: mould.code },
      update: {
        name: mould.name,
        shape: mould.shape,
        active: true,
      },
      create: {
        ...mould,
        measurementStatus: "PARTIAL",
        active: true,
      },
    });
  }

  console.log(`Seeded ${moulds.length} moulds.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
