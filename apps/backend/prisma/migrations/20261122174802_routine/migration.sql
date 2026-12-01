-- CreateTable
CREATE TABLE "RoutineTask" (
    "id" UUID NOT NULL,
    "accountId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "startDate" TEXT NOT NULL,
    "endDate" TEXT,
    "time" TEXT,
    "icon" TEXT NOT NULL,
    "steps" JSONB NOT NULL,
    "daily" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "RoutineTask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoutineOccurrence" (
    "id" UUID NOT NULL,
    "taskId" UUID NOT NULL,
    "date" TEXT NOT NULL,
    "title" TEXT,
    "time" TEXT,
    "icon" TEXT,
    "steps" JSONB,
    "hasOverride" BOOLEAN NOT NULL DEFAULT false,
    "completed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "RoutineOccurrence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Preference" (
    "accountId" UUID NOT NULL,
    "color" TEXT NOT NULL DEFAULT 'blue',
    "textSize" TEXT NOT NULL DEFAULT 'normal',

    CONSTRAINT "Preference_pkey" PRIMARY KEY ("accountId")
);

-- CreateIndex
CREATE INDEX "RoutineTask_accountId_startDate_idx" ON "RoutineTask"("accountId", "startDate");

-- CreateIndex
CREATE UNIQUE INDEX "RoutineOccurrence_taskId_date_key" ON "RoutineOccurrence"("taskId", "date");

-- AddForeignKey
ALTER TABLE "RoutineTask" ADD CONSTRAINT "RoutineTask_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoutineOccurrence" ADD CONSTRAINT "RoutineOccurrence_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "RoutineTask"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Preference" ADD CONSTRAINT "Preference_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE CASCADE ON UPDATE CASCADE;
