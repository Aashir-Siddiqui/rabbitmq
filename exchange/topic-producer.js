import amqp from "amqplib"

async function publish(routingKey, order) {
    const connection = await amqp.connect('amqp://localhost');
    const channel = await connection.createChannel();

    const exchange = 'order_topic';
    await channel.assertExchange(exchange, 'topic', { durable: true });

    channel.publish(exchange, routingKey, Buffer.from(JSON.stringify(order)), { persistent: true });
    console.log(`Published [${routingKey}]`);

    setTimeout(() => connection.close(), 500);
}

publish('order.created.karachi', { id: 'ORD200' });
publish('order.cancelled.lahore', { id: 'ORD201' });
publish('order.created.lahore', { id: 'ORD202' });