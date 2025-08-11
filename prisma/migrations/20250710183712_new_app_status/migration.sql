-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AppStatus" ADD VALUE 'DEVIATION_L1_OPS';
ALTER TYPE "AppStatus" ADD VALUE 'DEVIATION_L2_OPS';
ALTER TYPE "AppStatus" ADD VALUE 'DEVIATION_L3_OPS';
ALTER TYPE "AppStatus" ADD VALUE 'COLLECTION_FILLED';
ALTER TYPE "AppStatus" ADD VALUE 'DEVIATION_L1_COLLECTION';
ALTER TYPE "AppStatus" ADD VALUE 'DEVIATION_L2_COLLECTION';
ALTER TYPE "AppStatus" ADD VALUE 'COLLECTION_APPROVED';

-- AlterEnum
ALTER TYPE "UserType" ADD VALUE 'OPS_L3_CHECKER';
