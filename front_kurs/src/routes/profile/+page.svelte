<script>
  import { user } from '$lib/stores';
  import { api } from '$lib/api';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  // ⚡ В Svelte 5 переменные НЕ обновляют интерфейс без $state()
  let loading = $state(true);
  let profile = $state(null);
  let errorMsg = $state('');

  onMount(async () => {
    if (!$user) { goto('/login'); return; }
    
    try {
      profile = await api.get('/profile/');
    } catch (err) {
      errorMsg = err.message || 'Ошибка загрузки профиля';
    } finally {
      loading = false;
    }
  });
</script>

{#if loading}
  <p>⏳ Загрузка...</p>
{:else if errorMsg}
  <p style="color: red; padding: 10px; background: #fee; border-radius: 4px;">⚠️ {errorMsg}</p>
{:else if profile}
  <div style="border: 1px solid #ccc; padding: 15px; border-radius: 8px; max-width: 400px;">
    <p><strong>ФИО:</strong> {profile.first_name} {profile.last_name}</p>
    <p><strong>Email:</strong> {profile.email}</p>
    <p><strong>Роль:</strong> {profile.role === 'teacher' ? 'Учитель' : 'Ученик'}</p>
  </div>
{:else}
  <p>Нет данных</p>
{/if}