import amqp from "amqplib"

async function listen() {
    try {
        const connection = await amqp.connect('amqp://localhost');
        const channel = await connection.createChannel();

        const exchange = 'order_status_direct';
        await channel.assertExchange(exchange, 'direct', { durable: true });

        const q = await channel.assertQueue('created_queue', { durable: true })
        await channel.bindQueue(q.queue, exchange, 'order.cancelled');

        channel.consume(q.queue, (msg) => {
            const order = JSON.parse(msg.content.toString());
            console.log(`Order cancelled: ${order.id}`);
            channel.ack(msg);
        })
    } catch (error) {
        console.log(error)
    }
}

listen()