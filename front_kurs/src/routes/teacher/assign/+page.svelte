<script>
  import { user } from '$lib/stores';
  import { api } from '$lib/api';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  let assignments = $state([]);
  let students = $state([]);
  let loading = $state(true);
  let errorMsg = $state('');
  let successMsg = $state('');
  
  let selectedAssignmentId = $state('');
  let selectedStudentIds = $state([]);

  onMount(async () => {
    if (!$user || $user.user.role !== 'teacher') {
      goto('/login');
      return;
    }
    
    try {
      // Загружаем публичные задания и список привязанных учеников параллельно
      const [assignsData, studentsData] = await Promise.all([
        api.get('/assignments/public/'),
        api.get('/teacher/students/')
      ]);
      assignments = assignsData;
      students = studentsData;
    } catch (err) {
      errorMsg = err.message || 'Не удалось загрузить данные';
    } finally {
      loading = false;
    }
  });

  async function handleSubmit(e) {
    e.preventDefault();
    errorMsg = '';
    successMsg = '';
    
    if (!selectedAssignmentId) {
      errorMsg = 'Выберите задание из списка';
      return;
    }
    if (selectedStudentIds.length === 0) {
      errorMsg = 'Выберите хотя бы одного ученика';
      return;
    }

    try {
      const res = await api.post('/teacher/assign-to-students/', {
        assignment_id: selectedAssignmentId,
        student_ids: selectedStudentIds
      });
      successMsg = res.message || 'Задание успешно назначено!';
      selectedStudentIds = []; // Сбрасываем чекбоксы после успеха
    } catch (err) {
      errorMsg = err.message || 'Ошибка при назначении';
    }
  }
</script>

<h1>Назначить задание ученикам</h1>

{#if loading}
  <p>⏳ Загрузка данных...</p>
{:else}
  {#if errorMsg}
    <div style="background: #fee; color: #c00; padding: 10px; border-radius: 6px; margin-bottom: 15px;">⚠️ {errorMsg}</div>
  {/if}
  {#if successMsg}
    <div style="background: #efe; color: #0a0; padding: 10px; border-radius: 6px; margin-bottom: 15px;">✅ {successMsg}</div>
  {/if}

  <form onsubmit={(e) => handleSubmit(e)} style="max-width: 600px; margin-top: 20px;">
    <label style="display: block; margin-bottom: 20px;">
      <strong>1. Выберите задание:</strong><br>
      <select bind:value={selectedAssignmentId} style="margin-top: 6px; padding: 8px; width: 100%; max-width: 400px;" required>
        <option value="">-- Выберите задание --</option>
        {#each assignments as a}
          <option value={a.id}>{a.title} ({a.school_class?.grade} класс)</option>
        {/each}
      </select>
      {#if assignments.length === 0}
        <p style="color: #666; font-size: 0.9em; margin-top: 4px;">Сначала создайте задание в разделе «Банк заданий»</p>
      {/if}
    </label>

    <label style="display: block; margin-bottom: 25px;">
      <strong>2. Выберите учеников:</strong><br>
      <div style="margin-top: 8px; display: flex; flex-direction: column; gap: 8px;">
        {#each students as s}
          <label style="display: flex; align-items: center; cursor: pointer; padding: 6px; border: 1px solid #eee; border-radius: 4px;">
            <input type="checkbox" bind:group={selectedStudentIds} value={s.id} style="margin-right: 10px;">
            {s.first_name} {s.last_name} <span style="color: #888; margin-left: 6px;">({s.email})</span>
          </label>
        {/each}
        {#if students.length === 0}
          <p style="color: #666; font-size: 0.9em; margin-top: 4px;">Сначала привяжите учеников в разделе «Ученики»</p>
        {/if}
      </div>
    </label>

    <button type="submit" style="padding: 10px 20px; background: #1976d2; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 1rem;">
      Назначить задание
    </button>
  </form>
{/if}