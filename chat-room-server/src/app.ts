import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

const app = express();

app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: (process.env.CORS_ORIGINS?.split(',') ?? ['http://localhost:5173']),
  credentials: true
}));
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true, ts: Date.now() }));

// Minimal Swagger (extend later to scan route files)
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: { title: 'Chat Room API', version: '1.0.0' },
  },
  apis: [], // you can add './src/routes/**/*.ts' later
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

export default app;
