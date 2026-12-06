import {
  BadRequestException, Body, ConflictException, Controller, ForbiddenException, Get, HttpCode, Inject,
  NotFoundException, Param, ParseUUIDPipe, Put, UseGuards,
} from '@nestjs/common';
import { type Db, pgErrorCode, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

const MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic']);
const MAX_BYTES = 6_000_000;

/**
 * Board ک۴-۳: a pond's notes with their photos. The note itself travels as a synced record (pond_notes); each photo
 * follows on its own, after the server has the note, and is read back one at a time.
 */
@Controller('me/farms/:farmId')
@UseGuards(AuthGuard)
export class NotesController {
  constructor(@Inject(DB) private readonly db: Db) {}

  /** The notes of a pond's open cycle (or its last one), newest first. */
  @Get('ponds/:pondId/notes')
  list(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('pondId', ParseUUIDPipe) pondId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const rows = (
        await tx.execute<{ id: string; body: string; at: string; receivedAt: string; actor: string | null; mine: boolean; day: string; photos: string[] }>(sql`
          select n.id::text, n.body, to_json(n.occurred_at)#>>'{}' as at, to_json(n.created_at)#>>'{}' as "receivedAt",
            u.full_name as actor, n.created_by = ${auth.userId}::uuid as mine, n.local_date::text as day,
            coalesce((select array_agg(p.id::text order by p.created_at) from note_photos p where p.note_id = n.id), '{}') as photos
          from pond_notes n left join users u on u.id = n.created_by
          where n.farm_id = ${farmId} and n.pond_id = ${pondId} and n.deleted_at is null
            and n.cycle_id = (select id from pond_cycles c where c.farm_id = ${farmId} and c.pond_id = ${pondId}
              order by c.closed_on is null desc, c.stocked_on desc limit 1)
          order by n.occurred_at desc, n.id desc limit 100`)
      ).rows;
      return { notes: rows };
    }, { snapshot: true });
  }

  /** One photo of the caller's own note. Sending it again changes nothing. */
  @Put('notes/:noteId/photos/:photoId')
  @HttpCode(204)
  async upload(
    @Auth() auth: AccessClaims,
    @Param('farmId', ParseUUIDPipe) farmId: string,
    @Param('noteId', ParseUUIDPipe) noteId: string,
    @Param('photoId', ParseUUIDPipe) photoId: string,
    @Body() body: { mime?: unknown; data?: unknown },
  ) {
    if (typeof body?.mime !== 'string' || !MIMES.has(body.mime) || typeof body.data !== 'string')
      throw new BadRequestException({ reason: 'invalid_photo' });
    const bytes = Buffer.from(body.data, 'base64');
    if (!bytes.length || bytes.length > MAX_BYTES) throw new BadRequestException({ reason: 'photo_too_large' });
    await withUser(this.db, auth.userId, async (tx) => {
      const note = (await tx.execute<{ mine: boolean }>(sql`
        select created_by = ${auth.userId}::uuid as mine from pond_notes where id = ${noteId} and farm_id = ${farmId}`)).rows[0];
      // The note is still on its way: the phone tries again after it is sent.
      if (!note) throw new ConflictException({ reason: 'note_pending' });
      if (!note.mine) throw new ForbiddenException();
      try {
        await tx.execute(sql`
          insert into note_photos (id, farm_id, note_id, mime, bytes)
          values (${photoId}, ${farmId}, ${noteId}, ${body.mime}, ${bytes}) on conflict (id) do nothing`);
      } catch (e) {
        if (pgErrorCode(e) === '42501') throw new ForbiddenException();
        throw e;
      }
    });
  }

  @Get('photos/:photoId')
  photo(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('photoId', ParseUUIDPipe) photoId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const row = (await tx.execute<{ mime: string; data: string }>(sql`
        select mime, encode(bytes, 'base64') as data from note_photos where id = ${photoId} and farm_id = ${farmId}`)).rows[0];
      if (!row) throw new NotFoundException();
      return { mime: row.mime, data: row.data.replace(/\n/g, '') };
    });
  }
}
