const amqp = require('amqplib');
const config = require('./config');
const { getIO } = require('./socket');

let connection = null;
let channel = null;

async function connectRabbitMQ() {
    try {
        connection = await amqp.connect(config.rabbitmqUrl);
        console.log('Connected to RabbitMQ');

        connection.on('error', (err) => {
            console.error('RabbitMQ connection error:', err.message);
        });

        connection.on('close', () => {
            console.log('RabbitMQ connection lost. Retrying in 5s...');
            connection = null;
            channel = null;
            setTimeout(connectRabbitMQ, 5000);
        });

        channel = await connection.createChannel();
        await channel.assertQueue(config.queueName, { durable: true });

        console.log(`Listening on queue: ${config.queueName}`);

        channel.consume(config.queueName, (msg) => {
            if (!msg) return;

            let data;
            try {
                data = JSON.parse(msg.content.toString());
            } catch (err) {
                console.error('Failed to parse message:', err.message);
                channel.nack(msg, false, false);
                return;
            }

            console.log('Got message:', data);

            const io = getIO();
            io.emit('queue_message', data);

            channel.ack(msg);
        });

    } catch (err) {
        console.error('RabbitMQ connection failed:', err.message);
        console.log('Retrying in 5s...');
        setTimeout(connectRabbitMQ, 5000);
    }
}

module.exports = { connectRabbitMQ };
