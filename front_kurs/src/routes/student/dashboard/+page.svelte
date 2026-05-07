<script>
  import { api } from '$lib/api';
  import { onMount } from 'svelte';
  let stats = $state(null);
  let loading = $state(true);
  let error = $state('');
  onMount(async () => {
    try { stats = await api.get('/student/dashboard/'); }
    catch (e) { error = e.message; }
    finally { loading = false; }
  });
</script>
<h1>Кабинет ученика</h1>
{#if loading} <p>⏳ Загрузка...</p>
{:else if error} <p style="color:red">{error}</p>
{:else}
  <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:15px; max-width:400px;">
    <div style="padding:15px; border:1px solid #ddd; border-radius:8px; text-align:center;">
      <h3>Назначено</h3><p style="font-size:24px; font-weight:bold;">{stats.assigned_assignments}</p>
    </div>
    <div style="padding:15px; border:1px solid #ddd; border-radius:8px; text-align:center;">
      <h3>Выполнено</h3><p style="font-size:24px; font-weight:bold;">{stats.completed_assignments}</p>
    </div>
    <div style="padding:15px; border:1px solid #ddd; border-radius:8px; text-align:center;">
      <h3>Проверено</h3><p style="font-size:24px; font-weight:bold;">{stats.checked_assignments}</p>
    </div>
    <div style="padding:15px; border:1px solid #ddd; border-radius:8px; text-align:center;">
      <h3>Учителей</h3><p style="font-size:24px; font-weight:bold;">{stats.teachers_count}</p>
    </div>
  </div>
{/if}