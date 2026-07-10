import amqp from "amqplib";

async function receiveMail() {
    try {
        const connection = await amqp.connect("amqp://localhost");
        const channel = await connection.createChannel();

        const queueName = "subscribed_users_mail_queue";

        await channel.assertQueue(queueName, { durable: false });

        console.log(`Waiting for messages in queue: ${queueName}...`);

        channel.consume(queueName, (message) => {
            if (message !== null) {
                const mailData = JSON.parse(message.content.toString());
                console.log("Message received from subscribed user:", mailData);

                channel.ack(message);
            } else {
                console.log("Consumer cancelled by server");
            }
        });

    } catch (error) {
        console.error("Consumer Error:", error);
    }
}

receiveMail();