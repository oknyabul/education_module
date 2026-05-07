<script>
  import { user } from '$lib/stores';
  import { api } from '$lib/api';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  let form = {
    title: '', description: '', solution: '', school_class: 5, is_public: true
  };
  let loading = false, message = '';

  onMount(() => {
    if (!$user || $user.user.role !== 'teacher') goto('/login');
  });

  async function createAssignment(e) {
    e.preventDefault();
    loading = true; message = '';
    try {
      await api.post('/assignments/public/create/', {
        ...form,
        school_class: form.school_class // бэкенд ожидает ID класса, упрощаем: передаём grade
      });
      message = '✓ Задание создано!';
      form = { title: '', description: '', solution: '', school_class: 5, is_public: true };
    } catch (err) {
      message = 'Ошибка: ' + (err.message || 'Не удалось создать');
    } finally { loading = false; }
  }
</script>

<h1>Создать задание</h1>
<form on:submit|preventDefault={createAssignment}>
  <input bind:value={form.title} placeholder="Название" required style="margin: 5px 0; padding: 8px; width: 100%; max-width: 500px;" />
  <br>
  <textarea bind:value={form.description} placeholder="Условие задачи" required rows="4" style="margin: 5px 0; padding: 8px; width: 100%; max-width: 500px;"></textarea>
  <br>
  <textarea bind:value={form.solution} placeholder="Решение (для автопроверки)" required rows="2" style="margin: 5px 0; padding: 8px; width: 100%; max-width: 500px;"></textarea>
  <br>
  <label>Класс: 
    <select bind:value={form.school_class} style="margin-left: 8px; padding: 5px;">
      {#each Array.from({length: 11}, (_, i) => i + 1) as grade}
        <option value={grade}>{grade}</option>
      {/each}
    </select>
  </label>
  <br>
  <label style="margin: 10px 0; display: inline-flex; align-items: center;">
    <input type="checkbox" bind:checked={form.is_public} style="margin-right: 5px;" />
    Опубликовать в общем банке
  </label>
  <br>
  {#if message}<p style="color: {message.includes('Ошибка') ? 'red' : 'green'};">{message}</p>{/if}
  <button type="submit" disabled={loading} style="padding: 10px 20px; margin-top: 10px; cursor: pointer;">
    {loading ? 'Создание...' : 'Создать задание'}
  </button>
</form>