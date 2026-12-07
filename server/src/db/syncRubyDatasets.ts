// Non-destructive startup & seed sync for ruby-annotated datasets and cleaned Joyo vocabulary
import fs from 'fs';
import path from 'path';
import { Database as BetterSqliteDatabase } from 'better-sqlite3';
import { resolveServerRoot } from './database';
import {
  CURRICULUM_PILLARS,
  CURRICULUM_UNITS,
  CURRICULUM_LESSONS,
  CURRICULUM_EXERCISE_ITEMS
} from './seeds/curriculumSeeds';
import { ALL_JLPT_PACKS_SEED } from './seeds/jlptMockSeeds';

const HAS_KANJI_RE = /[\u4e00-\u9faf\u3400-\u4dbf]/;
const HAS_RUBY_RE = /\{[^{}|]+\|[^{}|]+\}/;

function needsRubyUpgrade(sample?: string | null): boolean {
  if (!sample) return false;
  return HAS_KANJI_RE.test(sample) && !HAS_RUBY_RE.test(sample);
}

/**
 * Populates or updates `joyo_kanji` from `client/src/data/joyoCatalogData.json`
 * when empty or containing legacy synthetic `"study / science of"` / `"great / major"` vocabulary.
 */
export function syncJoyoCatalog(db: BetterSqliteDatabase): void {
  const catalogPath = path.resolve(resolveServerRoot(), '../client/src/data/joyoCatalogData.json');
  if (!fs.existsSync(catalogPath)) return;

  const totalRow = db.prepare('SELECT COUNT(*) as c FROM joyo_kanji').get() as { c: number };
  const synthRow = db.prepare(`
    SELECT COUNT(*) as c FROM joyo_kanji
    WHERE vocabulary_json LIKE '%study / science of%' OR vocabulary_json LIKE '%great / major%'
  `).get() as { c: number };

  if (totalRow.c > 0 && synthRow.c === 0) return;

  const items = JSON.parse(fs.readFileSync(catalogPath, 'utf8')) as Array<{
    id: string;
    character: string;
    jlptLevel: string;
    grade?: number;
    strokeCount: number;
    freq?: number;
    primaryRadical?: string;
    radicals?: string[];
    onYomi?: string[];
    kunYomi?: string[];
    meanings?: string[];
    mnemonicMeaning?: string;
    mnemonicReading?: string;
    vocabulary?: Array<{ compound: string; reading: string; meaning: string }>;
  }>;

  if (totalRow.c === 0) {
    const insertStmt = db.prepare(`
      INSERT OR REPLACE INTO joyo_kanji (
        id, character, jlpt_level, grade, stroke_count, freq,
        primary_radical, radicals_json, on_yomi_json, kun_yomi_json,
        meanings_json, mnemonic_meaning, mnemonic_reading, vocabulary_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const tx = db.transaction(() => {
      for (const it of items) {
        insertStmt.run(
          it.id,
          it.character,
          it.jlptLevel,
          it.grade ?? null,
          it.strokeCount,
          it.freq ?? null,
          it.primaryRadical ?? null,
          JSON.stringify(it.radicals || []),
          JSON.stringify(it.onYomi || []),
          JSON.stringify(it.kunYomi || []),
          JSON.stringify(it.meanings || []),
          it.mnemonicMeaning ?? null,
          it.mnemonicReading ?? null,
          JSON.stringify(it.vocabulary || [])
        );
      }
    });
    tx();
    console.log(`[syncRubyDatasets] Seeded ${items.length} cleaned joyo_kanji rows.`);
  } else if (synthRow.c > 0) {
    const updateStmt = db.prepare('UPDATE joyo_kanji SET vocabulary_json = ? WHERE character = ?');
    const tx = db.transaction(() => {
      for (const it of items) {
        updateStmt.run(JSON.stringify(it.vocabulary || []), it.character);
      }
    });
    tx();
    console.log(`[syncRubyDatasets] Purged ${synthRow.c} synthetic joyo_kanji vocabulary rows.`);
  }
}

/**
 * Non-destructively upgrades stale unannotated SQLite rows (curriculum units/lessons/exercises,
 * JLPT exam_packages, and joyo_kanji) while preserving user completions and exam attempts.
 */
export function syncRubyDatasets(db: BetterSqliteDatabase): void {
  try {
    // 1. Check if curriculum units/lessons/exercise_items have unannotated Japanese rows
    const sampleUnit = db.prepare(`SELECT title FROM units WHERE id = 'u_n5_vocab_1'`).get() as { title?: string } | undefined;
    const sampleEx = db.prepare(`SELECT prompt FROM exercise_items WHERE id = 'item_n5_g1_1'`).get() as { prompt?: string } | undefined;

    if (needsRubyUpgrade(sampleUnit?.title) || needsRubyUpgrade(sampleEx?.prompt)) {
      const upsertPillar = db.prepare(`
        INSERT INTO skill_pillars (id, level_id, code, title, max_score)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET title = excluded.title, max_score = excluded.max_score
      `);
      const upsertUnit = db.prepare(`
        INSERT INTO units (id, skill_pillar_id, title, description, order_index)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET title = excluded.title, description = excluded.description, order_index = excluded.order_index
      `);
      const upsertLesson = db.prepare(`
        INSERT INTO lessons (id, unit_id, title, lesson_type, estimated_minutes, order_index)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET title = excluded.title, lesson_type = excluded.lesson_type, estimated_minutes = excluded.estimated_minutes, order_index = excluded.order_index
      `);
      const upsertItem = db.prepare(`
        INSERT INTO exercise_items (id, lesson_id, item_type, prompt, passage_text, audio_url, options_json, correct_answer_json, explanation)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          prompt = excluded.prompt,
          passage_text = excluded.passage_text,
          audio_url = excluded.audio_url,
          options_json = excluded.options_json,
          correct_answer_json = excluded.correct_answer_json,
          explanation = excluded.explanation
      `);

      const tx = db.transaction(() => {
        for (const p of CURRICULUM_PILLARS) {
          upsertPillar.run(p.id, p.levelId, p.code, p.title, p.maxScore);
        }
        for (const u of CURRICULUM_UNITS) {
          upsertUnit.run(u.id, u.skillPillarId, u.title, u.description, u.orderIndex);
        }
        for (const l of CURRICULUM_LESSONS) {
          upsertLesson.run(l.id, l.unitId, l.title, l.lessonType, l.estimatedMinutes, l.orderIndex);
        }
        db.prepare(`UPDATE lessons SET title = ? WHERE id = 'kanji_n5_01_nichi'`)
          .run('Foundational Daily Kanji ({日|にち}, {本|ほん}, {人|じん}, etc.)');
        for (const it of CURRICULUM_EXERCISE_ITEMS) {
          upsertItem.run(
            it.id,
            it.lessonId,
            it.itemType,
            it.prompt,
            it.passageText || null,
            it.audioUrl || null,
            JSON.stringify(it.options),
            JSON.stringify(it.correctAnswer),
            it.explanation
          );
        }
      });
      tx();
      console.log('[syncRubyDatasets] Upgraded curriculum tables with ruby annotations.');
    }

    // 2. Check if JLPT exam_packages need ruby upgrade
    const samplePack = db.prepare(`SELECT package_data_json FROM exam_packages WHERE id = 'jlpt_n5_mock_pack_01'`).get() as { package_data_json?: string } | undefined;
    if (samplePack?.package_data_json && !HAS_RUBY_RE.test(samplePack.package_data_json)) {
      const updatePack = db.prepare(`
        UPDATE exam_packages SET
          title_en = ?, title_id = ?, thematic_focus_en = ?, thematic_focus_id = ?,
          total_questions = ?, package_data_json = ?
        WHERE id = ?
      `);
      const tx = db.transaction(() => {
        for (const pkg of ALL_JLPT_PACKS_SEED) {
          updatePack.run(
            pkg.titleEn,
            pkg.titleId,
            pkg.thematicFocusEn,
            pkg.thematicFocusId,
            pkg.totalQuestions,
            JSON.stringify(pkg),
            pkg.id
          );
        }
      });
      tx();
      console.log(`[syncRubyDatasets] Upgraded ${ALL_JLPT_PACKS_SEED.length} JLPT exam_packages with ruby annotations.`);
    }

    // 3. Ensure joyo_kanji is seeded and clean of synthetic vocabulary
    syncJoyoCatalog(db);
  } catch (err) {
    console.warn('[syncRubyDatasets] Non-fatal sync warning:', err);
  }
}
