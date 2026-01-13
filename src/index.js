export default {
    async fetch(request, env) {
        // -----------------------------
        // CORS HEADERS
        // -----------------------------
        const corsHeaders = {
            "Access-Control-Allow-Origin": "*", // change to your domain later if needed
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
        };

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
            // -----------------------------
            // PARSE BODY
            // -----------------------------
            const {
                workspaceId,
                type = "Unknown Error",
                endpoint = "N/A",
                message = "N/A",
                stack = "N/A",
                time = new Date().toISOString(),
            } = await request.json();

            // -----------------------------
            // SLACK PAYLOAD
            // -----------------------------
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

            // -----------------------------
            // SEND TO SLACK
            // -----------------------------
            const slackResponse = await fetch(env.SLACK_WEBHOOK_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const slackText = await slackResponse.text();

            if (!slackResponse.ok || slackText !== "ok") {
                throw new Error(`Slack rejected request: ${slackText}`);
            }

            // -----------------------------
            // SUCCESS RESPONSE
            // -----------------------------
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
            // -----------------------------
            // ERROR RESPONSE
            // -----------------------------
            return new Response(
                JSON.stringify({
                    status: "error",
                    message: err.message || "Internal Server Error",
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
