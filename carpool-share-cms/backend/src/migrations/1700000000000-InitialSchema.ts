import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1700000000000 implements MigrationInterface {
    name = 'InitialSchema1700000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Users table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "users" (
                "id" SERIAL PRIMARY KEY,
                "email" VARCHAR(255) NOT NULL UNIQUE,
                "password" VARCHAR(255) NOT NULL,
                "name" VARCHAR(255) NOT NULL,
                "avatar" VARCHAR(255),
                "phone" VARCHAR(20),
                "role" VARCHAR(20) NOT NULL DEFAULT 'user',
                "isActive" BOOLEAN NOT NULL DEFAULT true,
                "lastLoginAt" TIMESTAMP,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
            )
        `);

        // Products table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "products" (
                "id" SERIAL PRIMARY KEY,
                "name" VARCHAR(255) NOT NULL,
                "description" TEXT,
                "category" VARCHAR(100) NOT NULL,
                "originalPrice" DECIMAL(10,2) NOT NULL,
                "currency" VARCHAR(10) NOT NULL DEFAULT 'CNY',
                "billingCycle" VARCHAR(20) NOT NULL,
                "maxSeats" INTEGER NOT NULL,
                "features" JSONB,
                "imageUrl" VARCHAR(500),
                "isActive" BOOLEAN NOT NULL DEFAULT true,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
            )
        `);

        // Carpools table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "carpools" (
                "id" SERIAL PRIMARY KEY,
                "productId" INTEGER NOT NULL,
                "ownerId" INTEGER NOT NULL,
                "name" VARCHAR(255) NOT NULL,
                "description" TEXT,
                "totalSeats" INTEGER NOT NULL,
                "availableSeats" INTEGER NOT NULL,
                "pricePerSeat" DECIMAL(10,2) NOT NULL,
                "status" VARCHAR(20) NOT NULL DEFAULT 'active',
                "startDate" DATE NOT NULL,
                "nextBillingDate" DATE NOT NULL,
                "rules" TEXT,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "FK_carpool_product" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE CASCADE,
                CONSTRAINT "FK_carpool_owner" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE CASCADE
            )
        `);

        // Participants table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "participants" (
                "id" SERIAL PRIMARY KEY,
                "carpoolId" INTEGER NOT NULL,
                "userId" INTEGER NOT NULL,
                "joinDate" DATE NOT NULL,
                "expiryDate" DATE NOT NULL,
                "status" VARCHAR(20) NOT NULL DEFAULT 'active',
                "paymentStatus" VARCHAR(20) NOT NULL DEFAULT 'pending',
                "seatNumber" INTEGER,
                "notes" TEXT,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "FK_participant_carpool" FOREIGN KEY ("carpoolId") REFERENCES "carpools"("id") ON DELETE CASCADE,
                CONSTRAINT "FK_participant_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE,
                UNIQUE ("carpoolId", "userId")
            )
        `);

        // Payments table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "payments" (
                "id" SERIAL PRIMARY KEY,
                "userId" INTEGER NOT NULL,
                "carpoolId" INTEGER NOT NULL,
                "participantId" INTEGER,
                "amount" DECIMAL(10,2) NOT NULL,
                "currency" VARCHAR(10) NOT NULL DEFAULT 'CNY',
                "method" VARCHAR(50) NOT NULL,
                "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
                "transactionId" VARCHAR(255),
                "metadata" JSONB,
                "paidAt" TIMESTAMP,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "FK_payment_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE,
                CONSTRAINT "FK_payment_carpool" FOREIGN KEY ("carpoolId") REFERENCES "carpools"("id") ON DELETE CASCADE,
                CONSTRAINT "FK_payment_participant" FOREIGN KEY ("participantId") REFERENCES "participants"("id") ON DELETE SET NULL
            )
        `);

        // Notifications table
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "notifications" (
                "id" SERIAL PRIMARY KEY,
                "userId" INTEGER NOT NULL,
                "type" VARCHAR(50) NOT NULL,
                "channel" VARCHAR(20) NOT NULL,
                "title" VARCHAR(255) NOT NULL,
                "content" TEXT NOT NULL,
                "metadata" JSONB,
                "status" VARCHAR(20) NOT NULL DEFAULT 'pending',
                "sentAt" TIMESTAMP,
                "readAt" TIMESTAMP,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "FK_notification_user" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
            )
        `);

        // Create indexes
        await queryRunner.query(`CREATE INDEX "IDX_user_email" ON "users" ("email")`);
        await queryRunner.query(`CREATE INDEX "IDX_product_category" ON "products" ("category")`);
        await queryRunner.query(`CREATE INDEX "IDX_carpool_status" ON "carpools" ("status")`);
        await queryRunner.query(`CREATE INDEX "IDX_participant_expiry" ON "participants" ("expiryDate")`);
        await queryRunner.query(`CREATE INDEX "IDX_payment_status" ON "payments" ("status")`);
        await queryRunner.query(`CREATE INDEX "IDX_notification_user_status" ON "notifications" ("userId", "status")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Drop indexes
        await queryRunner.query(`DROP INDEX "IDX_notification_user_status"`);
        await queryRunner.query(`DROP INDEX "IDX_payment_status"`);
        await queryRunner.query(`DROP INDEX "IDX_participant_expiry"`);
        await queryRunner.query(`DROP INDEX "IDX_carpool_status"`);
        await queryRunner.query(`DROP INDEX "IDX_product_category"`);
        await queryRunner.query(`DROP INDEX "IDX_user_email"`);

        // Drop tables
        await queryRunner.query(`DROP TABLE "notifications"`);
        await queryRunner.query(`DROP TABLE "payments"`);
        await queryRunner.query(`DROP TABLE "participants"`);
        await queryRunner.query(`DROP TABLE "carpools"`);
        await queryRunner.query(`DROP TABLE "products"`);
        await queryRunner.query(`DROP TABLE "users"`);
    }
}