import { MigrationInterface, QueryRunner, Table, TableIndex } from "typeorm";

export class CreateSettingsTable1703923456789 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
            new Table({
                name: "settings",
                columns: [
                    {
                        name: "id",
                        type: "int",
                        isPrimary: true,
                        isGenerated: true,
                        generationStrategy: "increment",
                    },
                    {
                        name: "category",
                        type: "varchar",
                        length: "50",
                    },
                    {
                        name: "key",
                        type: "varchar",
                        length: "100",
                    },
                    {
                        name: "value",
                        type: "text",
                    },
                    {
                        name: "type",
                        type: "varchar",
                        length: "50",
                        default: "'string'",
                    },
                    {
                        name: "description",
                        type: "varchar",
                        length: "255",
                        isNullable: true,
                    },
                    {
                        name: "isSecret",
                        type: "boolean",
                        default: false,
                    },
                    {
                        name: "createdAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                    },
                    {
                        name: "updatedAt",
                        type: "timestamp",
                        default: "CURRENT_TIMESTAMP",
                        onUpdate: "CURRENT_TIMESTAMP",
                    },
                ],
            }),
            true
        );

        // Create unique index
        await queryRunner.createIndex(
            "settings",
            new TableIndex({
                name: "IDX_SETTINGS_CATEGORY_KEY",
                columnNames: ["category", "key"],
                isUnique: true,
            })
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropIndex("settings", "IDX_SETTINGS_CATEGORY_KEY");
        await queryRunner.dropTable("settings");
    }
}