import amqp from "amqplib";

export const MAIN_EXCHANGE = "restaurant_orders"
export const DLQ_EXCHANGE = "orders_dlx"
export const DLQ_QUEUE = "orders_dead_letter_queue"
export const DLQ_ROUTING_KEY = "failed"

export const getChannel = async () => {
    const connection = await amqp.connect("amqp://localhost");
    const channel = await connection.createChannel();
    return { connection, channel };
}

export const setupTopology = async (channel) => {
    await channel.assertExchange(MAIN_EXCHANGE, 'topic', { durable: true })
    await channel.assertExchange(DLQ_EXCHANGE, 'direct', { durable: true })
    await channel.assertQueue(DLQ_QUEUE, { durable: true })
    await channel.bindQueue(DLQ_QUEUE, DLQ_EXCHANGE, DLQ_ROUTING_KEY)
}

export const assertCityQueue = async (channel, queueName, bindingPattern) => {
    await channel.assertQueue(queueName, {
        durable: true,
        arguments: {
            "x-max-priority": 10,
            "x-dead-letter-exchange": DLQ_EXCHANGE,
            "x-dead-letter-routing-key": DLQ_ROUTING_KEY,
            "x-message-ttl": 30000
        }
    })
    await channel.bindQueue(queueName, MAIN_EXCHANGE, bindingPattern)
}

export const priorityToNumber = async (label) => {
    const map = { vip: 9, high: 6, normal: 1 }
    return map[label] ?? 1
}