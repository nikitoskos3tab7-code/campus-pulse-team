# Ручная проверка RLS с двумя аккаунтами

Используй только тестовые аккаунты A и B. Создай событие под A и сохрани его id. В DevTools Console локального Vite можно получить клиент командой:

    const { supabase } = await import('/src/lib/supabaseClient.js');
    const eventId = 'ВСТАВЬ_UUID_СОБЫТИЯ';

Сначала войди в приложении под B. Те же команды выполняй только после входа B, иначе проверишь гостевой доступ.

## T06: B не может изменить или удалить событие A

    const { data: changed, error: updateError } = await supabase.from('events').update({ title: 'Чужое событие' }).eq('id', eventId).select();
    console.log({ changed, updateError });

Ожидаемо: строка changed пуста. PostgREST/RLS может вернуть пустой результат без явной ошибки, поэтому проверь само событие:

    const { data: stillThere } = await supabase.from('events').select('id,title').eq('id', eventId).single();
    console.log(stillThere);

Заголовок должен остаться прежним. Затем аналогично попробуй удалить:

    const { data: deleted, error: deleteError } = await supabase.from('events').delete().eq('id', eventId).select();
    console.log({ deleted, deleteError });

Ожидаемо: deleted пустой, событие A всё ещё читается в афише.

## T07: B не читает запись A

Сначала под A запишись на событие. Под B попробуй запросить запись A, используя UUID тестового пользователя A:

    const { data: privateRows, error } = await supabase.from('event_members').select('*').eq('user_id', 'UUID_ПОЛЬЗОВАТЕЛЯ_A');
    console.log({ privateRows, error });

Ожидаемо: privateRows пустой. После этого убедись, что B читает свою запись, если записался на то же событие.

## Дополнительно T04/T05

Под B запишись один раз; повторный INSERT из UI не должен добавить строку, а прямой запрос должен получить конфликт уникальности или отказ RLS. Отмени свою запись и проверь, что запись A осталась. Составной первичный ключ (event_id,user_id) и RLS дают независимую защиту.

Сохрани скриншот/видео результата тестов в отчёт. Не публикуй токены, тестовые пароли или данные реальных студентов.
