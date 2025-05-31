import { MigrationInterface, QueryRunner } from 'typeorm';

export class ADDSESSAOSPEAKERS1745301234567 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "sessao_speakers" (
            "sessaoId" integer NOT NULL,
            "usuarioId" integer NOT NULL,
            PRIMARY KEY ("sessaoId","usuarioId")
            )
        `);
        await queryRunner.query(`CREATE INDEX "IDX_ss_sessao" ON "sessao_speakers" ("sessaoId")`);
        await queryRunner.query(`CREATE INDEX "IDX_ss_usuario" ON "sessao_speakers" ("usuarioId")`);
        await queryRunner.query(`
            ALTER TABLE "sessao_speakers"
            ADD CONSTRAINT "FK_ss_sessao" FOREIGN KEY ("sessaoId") REFERENCES "sessao"("id") ON DELETE CASCADE
        `);
        await queryRunner.query(`
            ALTER TABLE "sessao_speakers"
            ADD CONSTRAINT "FK_ss_usuario" FOREIGN KEY ("usuarioId") REFERENCES "usuario"("id") ON DELETE CASCADE
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sessao_speakers" DROP CONSTRAINT "FK_ss_usuario"`);
        await queryRunner.query(`ALTER TABLE "sessao_speakers" DROP CONSTRAINT "FK_ss_sessao"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ss_usuario"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ss_sessao"`);
        await queryRunner.query(`DROP TABLE "sessao_speakers"`);
    }
}
