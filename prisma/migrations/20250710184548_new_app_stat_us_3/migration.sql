/*
  Warnings:

  - The values [DEVIATION_L2_COLLECTION] on the enum `AppStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AppStatus_new" AS ENUM ('DRAFT', 'FORM_SUBMITTED', 'L0_SALES', 'DEVIATION_L1_SALES', 'DEVIATION_L2_SALES', 'DEVIATION_L3_SALES', 'DEVIATION_L4_SALES', 'DEVIATION_L5_SALES', 'SALES_APPROVED', 'CREDIT_FILLED', 'L0_CREDIT', 'DEVIATION_L1_CREDIT', 'DEVIATION_L2_CREDIT', 'DEVIATION_L3_CREDIT', 'DEVIATION_L4_CREDIT', 'DEVIATION_L5_CREDIT', 'CREDIT_APPROVED', 'OPS_FILLED', 'DEVIATION_L1_OPS', 'DEVIATION_L2_OPS', 'DEVIATION_L3_OPS', 'OPS_APPROVED', 'COLLECTION_FILLED', 'DEVIATION_L1_COLLECTION', 'DEVIATION_L_COLLECTION', 'COLLECTION_APPROVED', 'REJECTED');
ALTER TABLE "Application" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Application" ALTER COLUMN "status" TYPE "AppStatus_new" USING ("status"::text::"AppStatus_new");
ALTER TABLE "ActivityLog" ALTER COLUMN "from" TYPE "AppStatus_new" USING ("from"::text::"AppStatus_new");
ALTER TABLE "ActivityLog" ALTER COLUMN "to" TYPE "AppStatus_new" USING ("to"::text::"AppStatus_new");
ALTER TYPE "AppStatus" RENAME TO "AppStatus_old";
ALTER TYPE "AppStatus_new" RENAME TO "AppStatus";
DROP TYPE "AppStatus_old";
ALTER TABLE "Application" ALTER COLUMN "status" SET DEFAULT 'DRAFT';
COMMIT;
