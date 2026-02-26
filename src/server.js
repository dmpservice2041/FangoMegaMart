const express = require('express');
const http = require('http');
const config = require('./config');
const { initSocket } = require('./socket');
const { connectRabbitMQ } = require('./rabbitmq');

const app = express();
const server = http.createServer(app);

// health check
app.get('/', (req, res) => {
    res.send('Worker is running');
});

initSocket(server);

server.listen(config.port, async () => {
    console.log(`Server started on http://localhost:${config.port}`);
    await connectRabbitMQ();
});

// handle crashes
process.on('unhandledRejection', (err) => {
    console.error('Unhandled rejection:', err);
});

process.on('uncaughtException', (err) => {
    console.error('Uncaught exception:', err);
    process.exit(1);
});
