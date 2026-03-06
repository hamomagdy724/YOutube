exports.handler = async function(event, context) {
    const headers = {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store'
    };

    try {
        const { CLIENT_ID, CLIENT_SECRET, REFRESH_TOKEN } = process.env;

        if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
            const missing = [
                !CLIENT_ID && 'CLIENT_ID',
                !CLIENT_SECRET && 'CLIENT_SECRET',
                !REFRESH_TOKEN && 'REFRESH_TOKEN'
            ].filter(Boolean);
            return {
                statusCode: 500,
                headers,
                body: JSON.stringify({
                    error: 'missing_env_vars',
                    error_description: `Missing required environment variables: ${missing.join(', ')}`
                })
            };
        }

        // Ask Google for a fresh 1-hour access token using your forever refresh token
        const response = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: CLIENT_ID,
                client_secret: CLIENT_SECRET,
                refresh_token: REFRESH_TOKEN,
                grant_type: 'refresh_token'
            })
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                statusCode: response.status,
                headers,
                body: JSON.stringify({
                    error: data.error || 'token_error',
                    error_description: data.error_description || 'Failed to refresh access token'
                })
            };
        }

        // Securely hand just the temporary access token to your frontend
        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ access_token: data.access_token })
        };
    } catch (error) {
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                error: 'internal_error',
                error_description: 'Internal server error while refreshing token'
            })
        };
    }
};