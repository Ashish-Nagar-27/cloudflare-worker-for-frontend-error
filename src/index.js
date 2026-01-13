export default {
    async fetch(request, env) {
        if (request.method !== "POST") {
            return new Response("Method Not Allowed", { status: 405 });
        }

        try {
            const {
                workspaceId,
                type = "Unknown Error",
                endpoint = "N/A",
                message = "N/A",
                stack = "N/A",
                time = new Date().toISOString(),
            } = await request.json();

            const payload = {
                text: `🚨 *${workspaceId}* : *${type} Error Report*`,
                attachments: [
                    {
                        fields: [
                            { title: "API Endpoint", value: endpoint, short: false },
                            { title: "Error Message", value: message, short: false },
                            { title: "Error Stack", value: stack, short: false },
                            { title: "Time", value: time, short: false },
                        ],
                    },
                ],
            };

            const slackResponse = await fetch(env.SLACK_WEBHOOK_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });



            if (!slackResponse.ok) {
                return new Response("Failed to send to Slack", { status: 500 });
            }

            return new Response(
                JSON.stringify({ status: "success" }),
                { headers: { "Content-Type": "application/json" } }
            );
        } catch (err) {
            return new Response(
                JSON.stringify({ status: "error", message: err.message }),
                { status: 500 }
            );
        }
    },
};
