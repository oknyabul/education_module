<script>
  import { user } from '$lib/stores';
  import { api } from '$lib/api';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  let email = '', password = '', error = '', loading = false;

  onMount(() => {
    if ($user) {
      goto($user.user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard');
    }
  });

  async function handleLogin(e) {
    e.preventDefault();
    loading = true; error = '';
    try {
      const data = await api.post('/auth/login/', { email, password });
      user.login(data);
      goto(data.user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard');
    } catch (err) {
      error = 'Неверный email или пароль';
    } finally { loading = false; }
  }
</script>

<h1>Вход</h1>
<form on:submit|preventDefault={handleLogin}>
  <input bind:value={email} placeholder="Email" type="email" required style="margin-bottom: 10px; padding: 8px; width: 250px;" />
  <br>
  <input bind:value={password} placeholder="Пароль" type="password" required style="margin-bottom: 10px; padding: 8px; width: 250px;" />
  <br>
  {#if error}<p style="color: red;">{error}</p>{/if}
  <button type="submit" disabled={loading} style="padding: 8px 16px; cursor: pointer;">
    {loading ? 'Вход...' : 'Войти'}
  </button>
</form>