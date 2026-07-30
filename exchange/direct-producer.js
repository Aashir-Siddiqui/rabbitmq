import amqp from "amqplib"

async function publishOrderStatus(routingKey, order) {
    try {
        const connection = await amqp.connect('amqp://localhost')
        const channel = await connection.createChannel()

        const exchange = 'order_status_direct'
        await channel.assertExchange(exchange, 'direct', { durable: true })

        channel.publish(exchange, routingKey, Buffer.from(JSON.stringify(order)), { persistent: true })
        console.log(`Published [${routingKey}]`, order.id)

        setTimeout(() => connection.close(), 500);
    } catch (error) {
        console.log(error)
    }
}

publishOrderStatus('order.created', { id: 'ORD124', item: 'Biryani' });
publishOrderStatus('order.cancelled', { id: 'ORD125', item: 'Pizza' });