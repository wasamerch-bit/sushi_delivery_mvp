// server.js - Sushi Delivery MVP (clean version)
const fastify = require('fastify')({ logger: true });
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fastifyStatic = require('@fastify/static');
const fastifyCors = require('@fastify/cors');

fastify.register(fastifyCors, { origin: '*' });

// Serve static files from /public
fastify.register(fastifyStatic, {
  root: path.join(__dirname, 'public'),
  prefix: '/',
});

// --- Simple API routes ---

fastify.get('/api', async () => {
  return { message: 'Hello from sushi_delivery_mvp!' };
});

fastify.get('/orders', async () => {
  return [
    { id: 1, customer: 'Testkunde', status: 'pending' },
    { id: 2, customer: 'Maria', status: 'delivered' },
  ];
});

// --- Start server ---
const PORT = process.env.PORT || 3000;
fastify.listen({ port: Number(PORT), host: '0.0.0.0' })
  .then(() => console.log(`✅ Server listening on port ${PORT}`))
  .catch(err => {
    console.error('❌ Error starting server:', err);
    process.exit(1);
  });
