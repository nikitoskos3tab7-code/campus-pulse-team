export async function listMyEventIds(client, userId) {
  const { data, error } = await client.from('event_members').select('event_id').eq('user_id', userId); if (error) throw error; return new Set((data || []).map(row => row.event_id));
}
export async function joinEvent(client, eventId, userId) {
  const { error } = await client.from('event_members').insert({ event_id: eventId, user_id: userId }); if (error) throw error;
}
export async function leaveEvent(client, eventId, userId) {
  const { error } = await client.from('event_members').delete().eq('event_id', eventId).eq('user_id', userId); if (error) throw error;
}
