import { getChannel, setupTopology, DLQ_QUEUE } from "./setup.js";

const start = async () => {
    const { channel } = await getChannel()
    await setupTopology(channel)

    console.log(`DLQ monitor watching "${DLQ_QUEUE}" for failed/expired orders...`);

    channel.consume(DLQ_QUEUE, (msg) => {
        if (msg === null) return
        const failedOrder = JSON.parse(msg.content.toString())

        console.log("Failed orders need reviews", failedOrder)

        channel.ack(msg)
    })
}

start().catch(console.error)