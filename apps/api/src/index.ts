import Fastify from 'fastify';
import { translations } from '@cod/translation';
import jwtPlugin from './plugins/jwt';
import { authRoutes } from './routes/auth.routes';
import { tournamentRoutes } from './routes/tournament.routes';
import { matchRoutes } from './routes/match.routes';
import { leaderboardRoutes } from './routes/leaderboard.routes';

const fastify = Fastify({
  logger: true
});

fastify.register(jwtPlugin);
fastify.register(authRoutes, { prefix: '/api/auth' });
fastify.register(tournamentRoutes, { prefix: '/api/tournaments' });
fastify.register(matchRoutes, { prefix: '/api/matches' });
fastify.register(leaderboardRoutes, { prefix: '/api/leaderboard' });

fastify.get('/', async (request, reply) => {
  return { hello: translations.en.welcome };
});

fastify.get('/api/protected', {
  onRequest: fastify.authenticate
}, async (request, reply) => {
  return { message: 'This is a protected route', user: request.user };
});

const start = async () => {
  try {
    await fastify.listen({ port: 3000 });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
