import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPaymentRefundFields1703000000000 implements MigrationInterface {
    name = 'AddPaymentRefundFields1703000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Add refund-related columns to payments table
        await queryRunner.query(`ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "refunded" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "refundReason" text`);
        await queryRunner.query(`ALTER TABLE "payments" ADD COLUMN IF NOT EXISTS "refundedBy" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN IF EXISTS "refundedBy"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN IF EXISTS "refundReason"`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN IF EXISTS "refunded"`);
    }
}