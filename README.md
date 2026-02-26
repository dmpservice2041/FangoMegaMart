# RabbitMQ Consumer Worker

A Node.js worker service that consumes messages from a RabbitMQ queue and pushes them to connected clients in real time using Socket.IO.

## Prerequisites

- Node.js (v16+)
- RabbitMQ server running locally

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Configure `.env` (already included with defaults):

```
PORT=5000
RABBITMQ_URL=amqp://localhost
QUEUE_NAME=intern_queue
```

3. Start the server:

```bash
npm start
```

You should see:

```
Server started on http://localhost:5000
Connected to RabbitMQ
Listening on queue: intern_queue
```

## How to Test

### Publishing a message via CLI

Make sure you have `rabbitmqadmin` installed (comes with RabbitMQ management plugin), then run:

```bash
rabbitmqadmin publish exchange=amq.default routing_key=intern_queue payload='{"type":"notification","title":"Order Created","data":{"orderId":1234}}'
```

Or just go to http://localhost:15672 (login: guest/guest), navigate to the Queues tab, select `intern_queue`, and use the "Publish message" section.

### Connecting a Socket.IO client

Save this as `test.html` and open in a browser:

```html
<!DOCTYPE html>
<html>
<head>
  <title>Test Client</title>
  <script src="https://cdn.socket.io/4.7.4/socket.io.min.js"></script>
</head>
<body>
  <h2>Messages from queue:</h2>
  <div id="output"></div>

  <script>
    const socket = io('http://localhost:5000');

    socket.on('connect', () => {
      document.getElementById('output').innerHTML += '<p><b>Connected!</b></p>';
    });

    socket.on('queue_message', (msg) => {
      document.getElementById('output').innerHTML += '<p>' + JSON.stringify(msg) + '</p>';
    });

    socket.on('disconnect', () => {
      document.getElementById('output').innerHTML += '<p><i>Disconnected</i></p>';
    });
  </script>
</body>
</html>
```

Once the HTML page is open, publish a message from RabbitMQ and it should show up instantly on the page.

## Project Structure

```
src/
  server.js    - Express + HTTP server setup, entry point
  rabbitmq.js  - RabbitMQ connection, consumer logic
  socket.js    - Socket.IO initialization
  config.js    - Loads env vars
.env           - Environment config
```
