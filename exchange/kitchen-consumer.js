import amqp from "amqplib"

async function startKitchenConsumer() {
    const connection = await amqp.connect('amqp://localhost')
    const channel = await connection.createChannel()

    const exchange = 'order_events'
    await channel.assertExchange(exchange, 'fanout', { durable: true })

    const q = await channel.assertQueue('kitchen_queue', { durable: true })
    await channel.bindQueue(q.queue, exchange, '')

    console.log('Kitchen services listening...')

    channel.consume(q.queue, (msg) => {
        const order = JSON.parse(msg.content.toString())
        console.log(`kitchen preparing: ${order.item} for ${order.customer}`)
        channel.ack(msg)
    })
}

startKitchenConsumer()