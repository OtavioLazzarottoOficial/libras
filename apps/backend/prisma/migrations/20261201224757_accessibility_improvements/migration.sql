-- AlterTable
ALTER TABLE "Preference" ADD COLUMN     "contrast" TEXT NOT NULL DEFAULT 'normal';

-- AlterTable
ALTER TABLE "RoutineOccurrence" ADD COLUMN     "completedSteps" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "deleted" BOOLEAN NOT NULL DEFAULT false;
