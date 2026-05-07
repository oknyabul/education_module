<script>
  import { user } from '$lib/stores';
  import { api } from '$lib/api';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  let tasks = $state([]);
  let loading = $state(true);
  let errorMsg = $state('');
  let answer = $state('');
  let activeTask = $state(null);

  onMount(async () => {
    try {
      const data = await api.get('/student/assignments/all/');
      // Объединяем в один список для удобства
      tasks = [
        ...(data.assigned || []).map(t => ({...t, type: 'assigned'})),
        ...(data.public || []).map(t => ({...t, type: 'public'}))
      ];
    } catch (err) { errorMsg = err.message || 'Не удалось загрузить задания'; }
    finally { loading = false; }
  });

  async function submit(task) {
    if (!answer.trim()) return;
    try {
      const id = task.type === 'assigned' ? task.assignment.id : task.id;
      await api.post(`/student/assignments/${id}/submit/`, { student_answer: answer });
      answer = ''; activeTask = null;
      task.status = 'completed'; // мгновенное обновление UI
    } catch (err) { alert('Ошибка отправки: ' + err.message); }
  }
</script>

<h1>Мои задания</h1>
{#if loading} <p>⏳ Загрузка...</p>
{:else if errorMsg} <p style="color:red">⚠️ {errorMsg}</p>
{:else if tasks.length === 0} <p>Заданий нет</p>
{:else}
  {#each tasks as task}
    <div style="border:1px solid #ddd; padding:12px; margin:8px 0; border-radius:6px;">
      <strong>{task.assignment?.title || task.title}</strong>
      <span style="margin-left:8px; font-size:0.9em; color:{task.status==='checked'?'green':task.status==='completed'?'blue':'orange'}">
        [{task.status || 'в банке'}]
      </span>
      <p style="margin:6px 0; color:#444">{task.assignment?.description || task.description}</p>
      
      {#if task.status === 'assigned' || task.type === 'public'}
        {#if activeTask === task}
          <textarea bind:value={answer} rows="3" style="width:100%; margin:6px 0; padding:8px;" placeholder="Ваш ответ..."></textarea>
          <button on:click={() => submit(task)} style="padding:6px 12px; cursor:pointer;">Отправить</button>
          <button on:click={() => activeTask = null} style="margin-left:8px; padding:6px 12px;">Отмена</button>
        {:else}
          <button on:click={() => activeTask = task} style="cursor:pointer;">Выполнить</button>
        {/if}
      {:else}
        <p style="margin:4px 0;"><strong>Ваш ответ:</strong> {task.student_answer || '—'}</p>
        {#if task.status === 'checked'}<p><strong>Оценка:</strong> {task.score}/100 | {task.teacher_comment}</p>{/if}
      {/if}
    </div>
  {/each}
{/if}