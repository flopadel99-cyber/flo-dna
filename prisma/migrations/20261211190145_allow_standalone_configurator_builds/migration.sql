-- DropForeignKey
ALTER TABLE "flo_configurator_builds" DROP CONSTRAINT "flo_configurator_builds_playerId_fkey";

-- DropForeignKey
ALTER TABLE "flo_dna_tests" DROP CONSTRAINT "flo_dna_tests_playerId_fkey";

-- AlterTable
ALTER TABLE "flo_configurator_builds" ALTER COLUMN "playerId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "flo_dna_tests" ADD CONSTRAINT "flo_dna_tests_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "flo_players"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flo_configurator_builds" ADD CONSTRAINT "flo_configurator_builds_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "flo_players"("id") ON DELETE SET NULL ON UPDATE CASCADE;
