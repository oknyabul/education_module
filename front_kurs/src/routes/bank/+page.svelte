<script>
  import { user } from '$lib/stores';
  import { api } from '$lib/api';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  let assignments = $state([]);
  let loading = $state(true);
  let errorMsg = $state('');

  onMount(async () => {
    try {
      assignments = await api.get('/assignments/public/');
    } catch (err) { errorMsg = err.message || 'Не удалось загрузить задания'; }
    finally { loading = false; }
  });
</script>

<h1>Банк заданий</h1>
{#if loading} <p>⏳ Загрузка...</p>
{:else if errorMsg} <p style="color:red">⚠️ {errorMsg}</p>
{:else if assignments.length === 0} <p>Заданий пока нет</p>
{:else}
  {#each assignments as item}
    <div style="border:1px solid #ddd; padding:12px; margin:8px 0; border-radius:6px;">
      <strong>{item.title}</strong> {#if item.school_class}<span style="color:#666; font-size:0.9em">({item.school_class} кл.)</span>{/if}
      <p style="margin:8px 0; color:#444">{item.description}</p>
    </div>
  {/each}
{/if}