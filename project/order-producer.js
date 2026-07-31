import { getChannel, MAIN_EXCHANGE, setupTopology, priorityToNumber } from "./setup.js"

const publishOrder = async ({ id, city, item, customer, priority }) => {
    try {
        const { connection, channel } = await getChannel()
        await setupTopology(channel)

        const routingKey = `order.${city}.${priority}`
        const order = { id, city, item, customer, priority }

        channel.publish(MAIN_EXCHANGE, routingKey, Buffer.from(JSON.stringify(order))), {
            persistent: true,
            priority: priorityToNumber(priority)
        }

        console.log(`Published [${routingKey}] -> Order ${id} (${item})`)
        await channel.close()
        await connection.close()
    } catch (error) {
        console.log(error)
    }
}

async function run() {
    // Normal orders
    await publishOrder({ id: "ORD001", city: "karachi", item: "Chicken Karahi", customer: "Bilal", priority: "normal" });
    await publishOrder({ id: "ORD002", city: "lahore", item: "Nihari", customer: "Sana", priority: "normal" });

    // VIP order — should jump the queue when consumer picks next message
    await publishOrder({ id: "ORD003", city: "karachi", item: "BBQ Platter", customer: "Ahmed (VIP)", priority: "vip" });

    // A deliberately "bad" order — missing item — to demonstrate DLQ flow
    await publishOrder({ id: "ORD004", city: "lahore", item: null, customer: "Test Failure Case", priority: "high" });
}

run().catch(console.error);