import amqp from "amqplib"

async function listen() {
    try {
        const connection = await amqp.connect('amqp://localhost');
        const channel = await connection.createChannel();

        // direct
        // const exchange = 'order_status_direct';
        // await channel.assertExchange(exchange, 'direct', { durable: true });
        
        // topic
        const exchange = 'order_topic';
        await channel.assertExchange(exchange, 'topic', { durable: true });
        
        const q = await channel.assertQueue('created_queue', { durable: true })
        
        // direct
        // await channel.bindQueue(q.queue, exchange, 'order.created')

        // topic
        // await channel.bindQueue(q.queue, exchange, 'order.*.karachi');
        // await channel.bindQueue(q.queue, exchange, 'order.created.*');
        await channel.bindQueue(q.queue, exchange, 'order.#');

        channel.consume(q.queue, (msg) => {
            const order = JSON.parse(msg.content.toString());
            console.log(`New order received: ${order.id}`);
            channel.ack(msg);
        })
    } catch (error) {
        console.log(error)
    }
}

listen()