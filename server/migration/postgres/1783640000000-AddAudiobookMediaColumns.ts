import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAudiobookMediaColumns1783640000000
  implements MigrationInterface
{
  name = 'AddAudiobookMediaColumns1783640000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookAsin" character varying`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookIsbns" text`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookTitle" character varying`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookSubtitle" character varying`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookAuthors" text`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookNarrators" text`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookSeries" character varying`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookSeriesNumber" character varying`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookPublishYear" character varying`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookPublishedDate" character varying`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookRuntime" integer`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookDescription" text`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookImageUrl" text`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookSource" character varying`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_media_audiobook_asin" ON "media" ("audiobookAsin")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_media_audiobook_asin"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookSource"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookImageUrl"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookDescription"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookRuntime"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookPublishedDate"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookPublishYear"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookSeriesNumber"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookSeries"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookNarrators"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookAuthors"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookSubtitle"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookTitle"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookIsbns"`);
    await queryRunner.query(`ALTER TABLE "media" DROP COLUMN "audiobookAsin"`);
  }
}
