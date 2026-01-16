export default {
    async fetch(request, env) {
        // -----------------------------
        // ALLOWED ORIGINS
        // -----------------------------
        const allowedOrigins = [
            "http://localhost:5174",
            "http://localhost:5173",
            "http://localhost:5175",
            "https://app.trackocity.io",
            "https://stagging.trackocity.io",
        ];

        const origin = request.headers.get("Origin");
        const corsHeaders = allowedOrigins.includes(origin)
            ? {
                "Access-Control-Allow-Origin": origin,
                "Access-Control-Allow-Methods": "POST, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type",
            }
            : {};

        // -----------------------------
        // HANDLE PREFLIGHT
        // -----------------------------
        if (request.method === "OPTIONS") {
            return new Response(null, {
                status: 204,
                headers: corsHeaders,
            });
        }

        // -----------------------------
        // ALLOW ONLY POST
        // -----------------------------
        if (request.method !== "POST") {
            return new Response(
                JSON.stringify({
                    status: "error",
                    message: "Method Not Allowed",
                }),
                {
                    status: 405,
                    headers: {
                        ...corsHeaders,
                        "Content-Type": "application/json",
                    },
                }
            );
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

            const slackText = await slackResponse.text();

            if (!slackResponse.ok || slackText !== "ok") {
                throw new Error(`Slack rejected request: ${slackText}`);
            }

            return new Response(
                JSON.stringify({ status: "success" }),
                {
                    status: 200,
                    headers: {
                        ...corsHeaders,
                        "Content-Type": "application/json",
                    },
                }
            );
        } catch (err) {
            return new Response(
                JSON.stringify({
                    status: "error",
                    message: err.message,
                }),
                {
                    status: 500,
                    headers: {
                        ...corsHeaders,
                        "Content-Type": "application/json",
                    },
                }
            );
        }
    },
};
