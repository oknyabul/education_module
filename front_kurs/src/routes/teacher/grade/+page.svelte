<script>
  import { api } from '$lib/api';
  import { onMount } from 'svelte';
  let items = $state([]);
  let loading = $state(true);
  let error = $state('');
  let score = $state('');
  let comment = $state('');
  let activeId = $state(null);

  onMount(async () => {
    try { items = await api.get('/teacher/assignments-to-grade/'); } // добавь этот эндпоинт в бэк!
    catch (e) { error = e.message || 'Эндпоинт не найден (добавь в бэк)'; }
    finally { loading = false; }
  });

  async function grade(id) {
    if (!score) return;
    try {
      await api.post(`/teacher/grade-assignment/${id}/`, { score: +score, teacher_comment: comment });
      activeId = null; score = ''; comment = '';
      items = await api.get('/teacher/assignments-to-grade/'); // перезагрузка
    } catch (e) { alert(e.message); }
  }
</script>
<h1>Проверка работ</h1>
{#if loading} <p>⏳ Загрузка...</p>
{:else if error} <p style="color:red">{error}</p>
{:else if items.length === 0} <p>Нет работ для проверки</p>
{:else}
  {#each items as item}
    <div style="border:1px solid #ddd; padding:12px; margin:8px 0; border-radius:6px;">
      <strong>Ученик:</strong> {item.student?.first_name} {item.student?.last_name}<br>
      <strong>Задание:</strong> {item.assignment?.title}<br>
      <strong>Ответ:</strong> {item.student_answer || '—'}
      {#if item.status !== 'checked'}
        {#if activeId === item.id}
          <div style="margin-top:8px;">
            <input bind:value={score} type="number" min="0" max="100" placeholder="Оценка" style="width:60px; padding:4px;">
            <input bind:value={comment} placeholder="Коммент" style="margin-left:6px; padding:4px;">
            <button on:click={() => grade(item.id)} style="margin-left:6px; padding:4px 8px;">Сохранить</button>
            <button on:click={() => activeId = null} style="margin-left:4px;">✕</button>
          </div>
        {:else}
          <button on:click={() => activeId = item.id} style="margin-top:6px; cursor:pointer;">Оценить</button>
        {/if}
      {:else}
        <p style="color:green; margin-top:4px;">✅ Проверено: {item.score}/100</p>
      {/if}
    </div>
  {/each}
{/if}