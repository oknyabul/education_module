<script>
  import { user } from '$lib/stores';
  import { api } from '$lib/api';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  let teachers = $state([]);
  let email = $state('');
  let loading = $state(true);
  let msg = $state('');

  onMount(async () => { loadTeachers(); });

  async function loadTeachers() {
    try { teachers = await api.get('/student/teachers/'); } 
    catch (err) { msg = 'Ошибка загрузки'; }
    finally { loading = false; }
  }

  async function connect(e) {
    e.preventDefault(); msg = '';
    try {
      const res = await api.post('/student/connect-teacher/', { teacher_email: email });
      msg = res.message || 'Успешно привязан!';
      email = '';
      await loadTeachers();
    } catch (err) { msg = 'Ошибка: ' + err.message; }
  }
</script>

<h1>Мои учителя</h1>
<form on:submit|preventDefault={connect} style="margin:15px 0; padding:10px; background:#f9f9f9; border-radius:6px;">
  <input bind:value={email} type="email" placeholder="Email учителя" required style="padding:8px; width:250px;" />
  <button type="submit" style="padding:8px 12px; margin-left:8px;">Привязать</button>
</form>
{#if msg}<p style="color:{msg.includes('Ошибка')?'red':'green'}">{msg}</p>{/if}
{#if loading} <p>⏳ Загрузка...</p>
{:else if teachers.length === 0} <p>Учителей пока нет</p>
{:else}
  <ul>{#each teachers as t}<li>{t.first_name} {t.last_name} ({t.email})</li>{/each}</ul>
{/if}