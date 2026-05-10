import { checkDatabaseConnection } from './config/db';
import { env } from './config/env';
import { app } from './app';

const bootstrap = async () => {
  await checkDatabaseConnection();
  app.listen(env.port, () => {
    console.log(`Server running on http://localhost:${env.port}`);
  });
};

bootstrap().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
