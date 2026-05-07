<script>
  import { user } from '$lib/stores';
  import { api } from '$lib/api';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  let students = $state([]);
  let email = $state('');
  let loading = $state(true);
  let msg = $state('');

  onMount(async () => { loadStudents(); });

  async function loadStudents() {
    try { students = await api.get('/teacher/students/'); }
    catch (err) { msg = 'Ошибка загрузки'; }
    finally { loading = false; }
  }

  async function connect(e) {
    e.preventDefault(); msg = '';
    try {
      const res = await api.post('/teacher/connect-student/', { student_email: email });
      msg = res.message || 'Успешно привязан!';
      email = '';
      await loadStudents();
    } catch (err) { msg = 'Ошибка: ' + err.message; }
  }
</script>

<h1>Мои ученики</h1>
<form on:submit|preventDefault={connect} style="margin:15px 0; padding:10px; background:#f9f9f9; border-radius:6px;">
  <input bind:value={email} type="email" placeholder="Email ученика" required style="padding:8px; width:250px;" />
  <button type="submit" style="padding:8px 12px; margin-left:8px;">Привязать</button>
</form>
{#if msg}<p style="color:{msg.includes('Ошибка')?'red':'green'}">{msg}</p>{/if}
{#if loading} <p>⏳ Загрузка...</p>
{:else if students.length === 0} <p>Учеников пока нет</p>
{:else}
  <ul>{#each students as s}<li>{s.first_name} {s.last_name} ({s.email})</li>{/each}</ul>
{/if}