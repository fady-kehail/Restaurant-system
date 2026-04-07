import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import prisma from './utils/prisma';

const PORT = parseInt(process.env.PORT ?? '5000', 10);

async function startServer(): Promise<void> {
  try {
    // Test DB connection
    await prisma.$connect();
    console.log('✅ Database connected');

    // Auto-seed in demo mode
    if (process.env.DEMO_MODE === 'true') {
      console.log('🌱 DEMO_MODE enabled — running seed...');
      const { execSync } = await import('child_process');
      try {
        execSync('npx ts-node prisma/seed.ts', { stdio: 'inherit', cwd: process.cwd() });
      } catch {
        console.log('ℹ️  Seed already ran or no changes needed');
      }
    }

    app.listen(PORT, () => {
      if (process.env.NODE_ENV !== 'production') {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`📋 Environment: ${process.env.NODE_ENV ?? 'development'}`);
      } else {
        console.log(`🚀 Server running on port ${PORT} in production mode`);
      }
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
