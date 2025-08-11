-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "UserType" ADD VALUE 'OPS_L1_CHECKER';
ALTER TYPE "UserType" ADD VALUE 'OPS_L2_CHECKER';
ALTER TYPE "UserType" ADD VALUE 'COLLECTION_OFFICER';
ALTER TYPE "UserType" ADD VALUE 'AREA_COLLECTION_MANAGER';
ALTER TYPE "UserType" ADD VALUE 'NATIONAL_COLLECTION_HEAD';
ALTER TYPE "UserType" ADD VALUE 'OVERALL_COLLECTION_HEAD';
