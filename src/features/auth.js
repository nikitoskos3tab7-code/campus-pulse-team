export async function getSession(client) { const { data, error } = await client.auth.getSession(); if (error) throw error; return data.session; }
export async function signIn(client, email, password) { const { data, error } = await client.auth.signInWithPassword({ email, password }); if (error) throw error; return data; }
export async function signUp(client, email, password) { const { data, error } = await client.auth.signUp({ email, password }); if (error) throw error; return data; }
export async function signOut(client) { const { error } = await client.auth.signOut(); if (error) throw error; }
