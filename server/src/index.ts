import express from 'express';
import cors from 'cors';
import { initDatabase, db } from './db/database';
import { syncRubyDatasets } from './db/syncRubyDatasets';
import { dashboardRouter } from './routes/dashboard';
import { curriculumRouter } from './routes/curriculum';
import { srsRouter } from './routes/srs';
import { sessionsRouter } from './routes/sessions';
import { studioRouter } from './routes/studio';
import { speakingRouter } from './routes/speaking';
import { listeningRouter } from './routes/listening';
import { kanjiRouter } from './routes/kanji';
import { analyticsRouter } from './routes/analytics';
import { examsRouter } from './routes/exams';
import { writingRouter } from './routes/writing';
import { jpFulltextRouter } from './routes/jpFulltext';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Initialize DB schema & non-destructively upgrade stale ruby/joyo datasets
initDatabase();
syncRubyDatasets(db);

// Health probe
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'lingua-mastery-api',
    timestamp: new Date().toISOString(),
    database: 'connected'
  });
});

// Mount modular domain routes
app.use('/api/dashboard', dashboardRouter);
app.use('/api/curriculum', curriculumRouter);
app.use('/api/srs', srsRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/studio', studioRouter);
app.use('/api/speaking', speakingRouter);
app.use('/api/listening', listeningRouter);
app.use('/api/kanji', kanjiRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/exams', examsRouter);
app.use('/api/writing/fulltext', jpFulltextRouter);
app.use('/api/writing', writingRouter);

export const server = app.listen(PORT, () => {
  console.log(`[LinguaMastery API] Server listening on http://localhost:${PORT}`);
});
export default app;
