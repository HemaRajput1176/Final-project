import express from 'express';
import cors from 'cors';
import { json } from 'body-parser';
import { errorHandler } from './middlewares/error.middleware';
import apiRoutes from './routes';

const app = express();

app.use(cors());
app.use(json());

app.use('/api', apiRoutes);

// fallback
app.get('/', (_req, res) => res.send('Sky Watcher Backend'));

app.use(errorHandler);

export default app;
