import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import hpp from 'hpp';
import helmet from 'helmet';
import path from 'path';
import compression from 'compression';
import morgan from 'morgan';
import Routes from './routes/all.routes.js';
import Limiter from './middleware/rate-limiter.js';

const app = express();
app.use(morgan('dev'));
app.use(compression());
app.use(cors());
app.use(express.json());
app.use('/images', express.static(path.join(process.cwd(), 'public/images')));
app.use(cookieParser());
app.use(hpp());
app.use(helmet({
    crossOriginResourcePolicy: false
}));

app.use(Limiter);

app.use('/', Routes);

export default app;