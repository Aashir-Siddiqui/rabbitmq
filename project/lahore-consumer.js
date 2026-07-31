import { getChannel, setupTopology, assertCityQueue } from "./setup.js";

const QUEUE_NAME = "lahore_orders"
const BINDING_PATTERN = "order.lahore.#"

const processOrder = async (order) => {
    if (!order.item) {
        throw new Error(`Order ${order.id} missing item — cannot prepare`);
    }

    console.log(`[Lahore] Preparing "${order.item}" for ${order.customer} (priority: ${order.priority})`);
}

const start = async () => {
    const { channel } = await getChannel()
    await setupTopology(channel);
    await assertCityQueue(channel, QUEUE_NAME, BINDING_PATTERN);

    await channel.prefetch(1);

    console.log(`Lahore consumer listening on "${QUEUE_NAME}"...`)

    channel.consume(QUEUE_NAME, async (msg) => {
        if (msg === null) return;
        const order = JSON.parse(msg.content.toString());

        try {
            await processOrder(order);
            channel.ack(msg);
        } catch (error) {
            console.error(`[Lahore] Failed: ${error.message} — sending to DLQ`);
            channel.nack(msg, false, false);
        }
    });
}

start().catch(console.error)