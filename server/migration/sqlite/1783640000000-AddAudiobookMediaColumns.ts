import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAudiobookMediaColumns1783640000000
  implements MigrationInterface
{
  name = 'AddAudiobookMediaColumns1783640000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookAsin" varchar`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookIsbns" text`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookTitle" varchar`);
    await queryRunner.query(
      `ALTER TABLE "media" ADD "audiobookSubtitle" varchar`
    );
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookAuthors" text`);
    await queryRunner.query(
      `ALTER TABLE "media" ADD "audiobookNarrators" text`
    );
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookSeries" varchar`);
    await queryRunner.query(
      `ALTER TABLE "media" ADD "audiobookSeriesNumber" varchar`
    );
    await queryRunner.query(
      `ALTER TABLE "media" ADD "audiobookPublishYear" varchar`
    );
    await queryRunner.query(
      `ALTER TABLE "media" ADD "audiobookPublishedDate" varchar`
    );
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookRuntime" integer`);
    await queryRunner.query(
      `ALTER TABLE "media" ADD "audiobookDescription" text`
    );
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookImageUrl" text`);
    await queryRunner.query(`ALTER TABLE "media" ADD "audiobookSource" varchar`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_media_audiobook_asin" ON "media" ("audiobookAsin")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_media_audiobook_asin"`);
    await queryRunner.query(
      `CREATE TABLE "temporary_media" AS SELECT "id", "mediaType", "tmdbId", "tvdbId", "imdbId", "status", "status4k", "createdAt", "updatedAt", "lastSeasonChange", "mediaAddedAt", "serviceId", "serviceId4k", "externalServiceId", "externalServiceId4k", "externalServiceSlug", "externalServiceSlug4k", "ratingKey", "ratingKey4k", "jellyfinMediaId", "jellyfinMediaId4k" FROM "media"`
    );
    await queryRunner.query(`DROP TABLE "media"`);
    await queryRunner.query(`ALTER TABLE "temporary_media" RENAME TO "media"`);
  }
}
