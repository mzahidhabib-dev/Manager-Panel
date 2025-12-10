import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import './config/db.js';
import './models/associations.js';
import { errorHandler } from './middlewares/errorHandler.js';

import authRoutes from './routes/auth.routes.js';
import starRoutes from './routes/starsRoutes.js';
import categoryRoutes from './routes/category.routes.js';
import platformRoutes from './routes/platfroms.routes.js';
import suggestionRoutes from './routes/suggestions.routes.js';

dotenv.config();

const app = express();

// static folder
app.use('/uploads', express.static(path.resolve('uploads')));

// middleware
// app.use(helmet()); will enable it later
// app.use(cors());// will enable it later
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// routes
app.use('/api/manager', authRoutes);
app.use('/api/star', starRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/platform', platformRoutes);
app.use('/api/suggestions', suggestionRoutes);


// register global error handler last
app.use(errorHandler);


// start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
