import amqp from "amqplib";

async function sendMail() {
    try {
        const connection = await amqp.connect("amqp://localhost");
        const channel = await connection.createChannel();

        const exchange = "mail_exchange";
        const routingKeyForSubUser = "send_mail_to_sub_user";
        const routingKeyForNormalUser = "send_mail_to_normal_user";

        const message = {
            from: "aashir@gmail.com",
            to: "siddiqui@gmail.com",
            subject: "Hello TP mail",
            content: "Hello test"
        };

        await channel.assertExchange(exchange, "direct", { durable: false });
        await channel.assertQueue("subscribed_users_mail_queue", { durable: false });
        await channel.assertQueue("normal_users_mail_queue", { durable: false });

        await channel.bindQueue("subscribed_users_mail_queue", exchange, routingKeyForSubUser);
        await channel.bindQueue("normal_users_mail_queue", exchange, routingKeyForNormalUser);

        channel.publish(exchange, routingKeyForNormalUser, Buffer.from(JSON.stringify(message)));
        console.log("Message was sent successfully", message);

        setTimeout(() => {
            connection.close();
            process.exit(0);
        }, 500);

    } catch (error) {
        console.error("Error occurred:", error);
    }
}

sendMail();