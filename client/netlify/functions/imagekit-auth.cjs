const ImageKit = require('imagekit');

async function verifyUser(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const supabaseUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase environment variables are not configured on Netlify.');
  }

  // Verify the JWT directly via Supabase Auth REST API (avoids Node 20 WebSocket error in RealtimeClient)
  const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: supabaseAnonKey,
    },
  });

  if (!res.ok) return null;
  const user = await res.json().catch(() => null);
  return user?.id ? user : null;
}

exports.handler = async (event) => {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: { message: 'Method not allowed', status: 405 } }),
    };
  }

  try {
    const authHeader = event.headers.authorization || event.headers.Authorization;
    const user = await verifyUser(authHeader);

    if (!user) {
      return {
        statusCode: 401,
        headers,
        body: JSON.stringify({ error: { message: 'Authentication required.', status: 401 } }),
      };
    }

    const publicKey = process.env.IMAGEKIT_PUBLIC_KEY || process.env.VITE_IMAGEKIT_PUBLIC_KEY;
    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT || process.env.VITE_IMAGEKIT_URL_ENDPOINT;

    if (!publicKey || !privateKey || !urlEndpoint) {
      return {
        statusCode: 503,
        headers,
        body: JSON.stringify({
          error: {
            message: 'ImageKit is not configured. Add IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, and IMAGEKIT_URL_ENDPOINT in Netlify Environment Variables.',
            status: 503,
          },
        }),
      };
    }

    const ik = new ImageKit({ publicKey, privateKey, urlEndpoint });
    const authParams = ik.getAuthenticationParameters();

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        token: authParams.token,
        expire: authParams.expire,
        signature: authParams.signature,
        publicKey,
      }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: { message: err.message || 'Failed to generate upload credentials.', status: 500 },
      }),
    };
  }
};
