import amqp from "amqplib"

async function startSmsConsumer() {
    const connection = await amqp.connect('amqp://localhost');
    const channel = await connection.createChannel();

    const exchange = 'order_events';
    await channel.assertExchange(exchange, 'fanout', { durable: true });

    const q = await channel.assertQueue('sms_queue', { durable: true });
    await channel.bindQueue(q.queue, exchange, '');

    console.log('SMS service listening...');

    channel.consume(q.queue, (msg) => {
        const order = JSON.parse(msg.content.toString());
        console.log(`SMS sent to ${order.customer}: Your order ${order.id} is confirmed!`);
        channel.ack(msg);
    });
}

startSmsConsumer();