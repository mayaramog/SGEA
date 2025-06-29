import { MigrationInterface, QueryRunner } from 'typeorm';

export class ADDSESSAOINSCRICAO1745311111111 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "inscricao" ADD "sessaoId" integer`);
        await queryRunner.query(`CREATE INDEX "IDX_inscricao_sessao" ON "inscricao" ("sessaoId")`);
        await queryRunner.query(`
        ALTER TABLE "inscricao"
        ADD CONSTRAINT "FK_inscricao_sessao"
        FOREIGN KEY ("sessaoId") REFERENCES "sessao"("id") ON DELETE CASCADE
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "inscricao" DROP CONSTRAINT "FK_inscricao_sessao"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_inscricao_sessao"`);
        await queryRunner.query(`ALTER TABLE "inscricao" DROP COLUMN "sessaoId"`);
    }
}
