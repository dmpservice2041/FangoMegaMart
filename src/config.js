require('dotenv').config();

const config = {
    port: process.env.PORT || 5000,
    rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://localhost',
    queueName: process.env.QUEUE_NAME || 'intern_queue'
};

module.exports = config;
