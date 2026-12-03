export const CATEGORIES = [{ id: 'culture', label: 'Культура' }, { id: 'sport', label: 'Спорт' }, { id: 'hobby', label: 'Хобби' }, { id: 'volunteer', label: 'Волонтёрство' }, { id: 'science', label: 'Наука' }, { id: 'games', label: 'Игры' }];
export const COVERS = ['lavender','mint','coral','sunny','violet','night'];
export function validateEvent(input) {
  const errors = {};
  const title = (input.title || '').trim(); const description = (input.description || '').trim(); const location = (input.location || '').trim();
  if (title.length < 5 || title.length > 80) errors.title = 'Введите название длиной 5–80 символов.';
  if (description.length < 15 || description.length > 600) errors.description = 'Описание должно содержать 15–600 символов.';
  if (location.length < 3 || location.length > 120) errors.location = 'Место должно содержать 3–120 символов.';
  if (!CATEGORIES.some(item => item.id === input.category)) errors.category = 'Выберите категорию.';
  if (!COVERS.includes(input.cover_style)) errors.cover_style = 'Выберите оформление.';
  const starts = new Date(input.starts_at);
  if (!input.starts_at || Number.isNaN(starts.getTime()) || starts <= new Date()) errors.starts_at = 'Укажите дату и время в будущем.';
  return { errors, value: { title, description, location, category: input.category, cover_style: input.cover_style, starts_at: starts.toISOString() } };
}
export async function listEvents(client) {
  const { data, error } = await client.from('events').select('id,creator_id,title,description,category,starts_at,location,cover_style,created_at').gte('starts_at', new Date().toISOString()).order('starts_at', { ascending: true });
  if (error) throw error; return data || [];
}
export async function createEvent(client, userId, value) {
  const { data, error } = await client.from('events').insert({ ...value, creator_id: userId }).select().single(); if (error) throw error; return data;
}
export async function updateEvent(client, eventId, value) {
  const { data, error } = await client.from('events').update(value).eq('id', eventId).select().single(); if (error) throw error; return data;
}
export async function deleteEvent(client, eventId) { const { error } = await client.from('events').delete().eq('id', eventId); if (error) throw error; }
