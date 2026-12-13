import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const options = [
  // FOAMS
  { code: "foam_soft_eva", category: "FOAM", name: "Soft EVA", displayOrder: 10 },
  { code: "foam_medium_eva", category: "FOAM", name: "Medium EVA", displayOrder: 20 },
  { code: "foam_hard_eva", category: "FOAM", name: "Hard EVA", displayOrder: 30 },
  { code: "foam_soft_hard_soft", category: "FOAM", name: "Soft–Hard–Soft", displayOrder: 40 },
  { code: "foam_hard_soft_hard", category: "FOAM", name: "Hard–Soft–Hard", displayOrder: 50 },

  // SURFACES
  { code: "surface_fibreglass", category: "SURFACE", name: "Fibreglass", displayOrder: 10 },
  { code: "surface_50_50_carbon", category: "SURFACE", name: "50/50 Carbon", displayOrder: 20 },
  { code: "surface_3k_carbon", category: "SURFACE", name: "3K Carbon", displayOrder: 30 },
  { code: "surface_12k_carbon", category: "SURFACE", name: "12K Carbon", displayOrder: 40 },
  { code: "surface_18k_carbon", category: "SURFACE", name: "18K Carbon", displayOrder: 50 },
  { code: "surface_24k_carbon", category: "SURFACE", name: "24K Carbon", displayOrder: 60 },
  { code: "surface_forged_carbon", category: "SURFACE", name: "Forged Carbon", displayOrder: 70 },

  // INTERNAL TECHNOLOGIES
  { code: "internal_standard", category: "INTERNAL", name: "Standard", displayOrder: 10 },
  { code: "internal_flo_core", category: "INTERNAL", name: "FLO Core", displayOrder: 20 },
  { code: "internal_flo_air", category: "INTERNAL", name: "FLO Air", displayOrder: 30 },
  { code: "internal_flo_shock", category: "INTERNAL", name: "FLO Shock", displayOrder: 40 },

  // TEXTURES
  { code: "texture_smooth", category: "TEXTURE", name: "Smooth", displayOrder: 10 },
  { code: "texture_diamond_flow", category: "TEXTURE", name: "Diamond Flow", displayOrder: 20 },
  { code: "texture_wave", category: "TEXTURE", name: "Wave", displayOrder: 30 },
  { code: "texture_bolt", category: "TEXTURE", name: "Bolt", displayOrder: 40 },
  { code: "texture_micro_dot", category: "TEXTURE", name: "Micro Dot", displayOrder: 50 },
  { code: "texture_scribble", category: "TEXTURE", name: "Scribble", displayOrder: 60 },
  { code: "texture_x_weave", category: "TEXTURE", name: "X Weave", displayOrder: 70 },
  { code: "texture_diamond_flow_dense", category: "TEXTURE", name: "Diamond Flow Dense", displayOrder: 80 },


  // HOLE PATTERNS
  { code: "holes_1", category: "HOLES", name: "1", displayOrder: 10 },
  { code: "holes_12", category: "HOLES", name: "12", displayOrder: 20 },
  { code: "holes_24", category: "HOLES", name: "24", displayOrder: 30 },
  { code: "holes_36", category: "HOLES", name: "36", displayOrder: 40 },
  { code: "holes_48", category: "HOLES", name: "48", displayOrder: 50 },
  { code: "holes_53", category: "HOLES", name: "53", displayOrder: 60 },

  // PRODUCTION WEIGHT RANGES
  {
    code: "weight_345_355",
    category: "WEIGHT",
    name: "345–355 g",
    displayOrder: 10,
    productionData: { minGrams: 345, maxGrams: 355 }
  },
  {
    code: "weight_355_365",
    category: "WEIGHT",
    name: "355–365 g",
    displayOrder: 20,
    productionData: { minGrams: 355, maxGrams: 365 }
  },
  {
    code: "weight_365_375",
    category: "WEIGHT",
    name: "365–375 g",
    displayOrder: 30,
    productionData: { minGrams: 365, maxGrams: 375 }
  },

  // FINISHES
  {
    code: "finish_matte",
    category: "FINISH",
    name: "Matte",
    displayOrder: 10,
    compatibilityRules: { allows3DPattern: true }
  },
  {
    code: "finish_glossy",
    category: "FINISH",
    name: "Glossy",
    displayOrder: 20,
    compatibilityRules: { allows3DPattern: true }
  },
  {
    code: "finish_sanded",
    category: "FINISH",
    name: "Sanded",
    displayOrder: 30,
    compatibilityRules: { allows3DPattern: false }
  },

  // HANDLE
  {
    code: "handle_standard",
    category: "HANDLE",
    name: "Standard",
    displayOrder: 10
  },
  {
    code: "handle_extended",
    category: "HANDLE",
    name: "Extended",
    displayOrder: 20,
    compatibilityRules: { requiresExtendableMould: true }
  }
];

async function main() {
  for (const option of options) {
    await prisma.configuratorOption.upsert({
      where: { code: option.code },
      update: option,
      create: option,
    });
  }

  console.log(`Seed definition ready: ${options.length} configurator options.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
