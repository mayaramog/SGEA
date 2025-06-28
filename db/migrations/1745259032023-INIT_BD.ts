import { MigrationInterface, QueryRunner } from "typeorm";

export class INITBD1745259032023 implements MigrationInterface {
    name = 'INITBD1745259032023'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "sessao" (
            "id" SERIAL NOT NULL,
            "titulo" character varying NOT NULL,
            "descricao" character varying,
            "duracao" integer NOT NULL,
            "tipo" character varying NOT NULL,
            "capacidadeMaxima" integer,
            "type" character varying NOT NULL,
            "eventoId" integer,
            "dateCreated" TIMESTAMP NOT NULL DEFAULT NOW(),
            "lastUpdated" TIMESTAMP NOT NULL DEFAULT NOW(),
            "inscricaoAutomatica" boolean NOT NULL DEFAULT true,
            CONSTRAINT "PK_6ad1833c3da79f1ea71a741a181" PRIMARY KEY ("id")
        )`);
        await queryRunner.query(`CREATE INDEX "IDX_bf07d24ef1761f33dc31c10034" ON "sessao" ("type")`);

        await queryRunner.query(`CREATE TABLE "certificado" (
            "id" SERIAL NOT NULL,
            "codigoValidacao" uuid NOT NULL DEFAULT uuid_generate_v4(),
            "nomeUsuario" character varying NOT NULL,
            "nomeEventoSessao" character varying NOT NULL,
            "dataEmissao" TIMESTAMP NOT NULL,
            "usuarioId" integer,
            "eventoId" integer,
            "dateCreated" TIMESTAMP NOT NULL DEFAULT NOW(),
            "lastUpdated" TIMESTAMP NOT NULL DEFAULT NOW(),
            CONSTRAINT "UQ_3c8c5b847dc11f0af37cf0b3466" UNIQUE ("codigoValidacao"),
            CONSTRAINT "PK_aec6eed25d55c559a0f36fdad4b" PRIMARY KEY ("id")
        )`);

        await queryRunner.query(`CREATE TABLE "evento" (
            "id" SERIAL NOT NULL,
            "nome" character varying NOT NULL,
            "descricao" character varying NOT NULL,
            "data" TIMESTAMP NOT NULL,
            "local" character varying,
            "link" character varying,
            "status" character varying NOT NULL,
            "capacidadeMaxima" integer NOT NULL,
            "organizadorId" integer,
            "dateCreated" TIMESTAMP NOT NULL DEFAULT NOW(),
            "lastUpdated" TIMESTAMP NOT NULL DEFAULT NOW(),
            CONSTRAINT "PK_ceb2e9607555230aee6aff546b0" PRIMARY KEY ("id")
        )`);

        await queryRunner.query(`
            DO $$
            BEGIN
                IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'inscricao_status_enum') THEN
                    CREATE TYPE "inscricao_status_enum" AS ENUM('PENDENTE', 'CONFIRMADA', 'CANCELADA');
                END IF;
            END
            $$;
        `);

        await queryRunner.query(`CREATE TABLE "inscricao" (
            "id" SERIAL NOT NULL,
            "dataInscricao" TIMESTAMP NOT NULL,
            "status" "inscricao_status_enum" NOT NULL,
            "usuarioId" integer,
            "eventoId" integer,
            "tipo" character varying NOT NULL,
            "dateCreated" TIMESTAMP NOT NULL DEFAULT NOW(),
            "lastUpdated" TIMESTAMP NOT NULL DEFAULT NOW(),
            CONSTRAINT "PK_c28e1e6a95a31f051e60b499382" PRIMARY KEY ("id")
        )`);

        await queryRunner.query(`CREATE TABLE "usuario" (
            "id" SERIAL NOT NULL,
            "nome" character varying NOT NULL,
            "email" character varying NOT NULL,
            "dataInscricao" TIMESTAMP,
            "curriculoLattes" character varying,
            "nivelAcesso" character varying,
            "dateCreated" TIMESTAMP NOT NULL DEFAULT NOW(),
            "lastUpdated" TIMESTAMP NOT NULL DEFAULT NOW(),
            CONSTRAINT "UQ_2863682842e688ca198eb25c124" UNIQUE ("email"),
            CONSTRAINT "PK_a56c58e5cabaa04fb2c98d2d7e2" PRIMARY KEY ("id")
        )`);

        await queryRunner.query(`ALTER TABLE "sessao" ADD CONSTRAINT "FK_1ab0792e40624c46bd2567f45c5" FOREIGN KEY ("eventoId") REFERENCES "evento"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "certificado" ADD CONSTRAINT "FK_158e6df3b37a808af734d9b553b" FOREIGN KEY ("usuarioId") REFERENCES "usuario"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "certificado" ADD CONSTRAINT "FK_0acf6046fbcaf52f42391ef6546" FOREIGN KEY ("eventoId") REFERENCES "evento"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "evento" ADD CONSTRAINT "FK_f842ab6e9797c35694dcfa07bd4" FOREIGN KEY ("organizadorId") REFERENCES "usuario"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "inscricao" ADD CONSTRAINT "FK_1faadc388ec6d7f5053c16d5f98" FOREIGN KEY ("usuarioId") REFERENCES "usuario"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "inscricao" ADD CONSTRAINT "FK_db02c0db17c8cbe211d9f929dd9" FOREIGN KEY ("eventoId") REFERENCES "evento"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "inscricao" DROP CONSTRAINT "FK_db02c0db17c8cbe211d9f929dd9"`);
        await queryRunner.query(`ALTER TABLE "inscricao" DROP CONSTRAINT "FK_1faadc388ec6d7f5053c16d5f98"`);
        await queryRunner.query(`ALTER TABLE "evento" DROP CONSTRAINT "FK_f842ab6e9797c35694dcfa07bd4"`);
        await queryRunner.query(`ALTER TABLE "certificado" DROP CONSTRAINT "FK_0acf6046fbcaf52f42391ef6546"`);
        await queryRunner.query(`ALTER TABLE "certificado" DROP CONSTRAINT "FK_158e6df3b37a808af734d9b553b"`);
        await queryRunner.query(`ALTER TABLE "sessao" DROP CONSTRAINT "FK_1ab0792e40624c46bd2567f45c5"`);

        await queryRunner.query(`DROP INDEX "public"."IDX_7dd800c4bf0e3580c569a2dcf4"`);
        await queryRunner.query(`DROP TABLE "usuario"`);
        await queryRunner.query(`DROP TABLE "inscricao"`);
        await queryRunner.query(`DROP TABLE "evento"`);
        await queryRunner.query(`DROP TABLE "certificado"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_bf07d24ef1761f33dc31c10034"`);
        await queryRunner.query(`DROP TABLE "sessao"`);

        await queryRunner.query(`
            DO $$
            BEGIN
                IF EXISTS (SELECT 1 FROM pg_type WHERE typname = 'inscricao_status_enum') THEN
                    DROP TYPE "inscricao_status_enum";
                END IF;
            END
            $$;
        `);
    }
}
