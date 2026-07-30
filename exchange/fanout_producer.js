import amqp from "amqplib"

async function publishOrder(order) {
    const connection = await amqp.connect("amqp://localhost")
    const channel = await connection.createChannel()

    const exchange = 'order_events'
    await channel.assertExchange(exchange, 'fanout', { durable: true })

    const message = JSON.stringify(order)
    channel.publish(exchange, '', Buffer.from(message), { persistent: true })

    console.log('Order published', order.id)

    setTimeout(() => connection.close(), 500)
}

publishOrder({ id: 'ORD123', item: 'Chicken Karahi', customer: 'Aashir' });