import type { FastifyPluginAsync } from 'fastify';

/** Fixture feature module used by `featureRoutes.test.ts`. */
const anotherFeatureRoutes: FastifyPluginAsync = async (app) => {
  app.get('/fixtures/another-feature', async () => ({ feature: 'another' }));
};

export default anotherFeatureRoutes;
