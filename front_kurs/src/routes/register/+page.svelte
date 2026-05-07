<script>
  import { user } from '$lib/stores';
  import { api } from '$lib/api';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import { browser } from '$app/environment';

  let form = {
    email: '', 
    password: '', 
    password_confirm: '', 
    first_name: '', 
    last_name: '', 
    role: 'student'
  };
  let error = '';
  let loading = false;

  // Проверка авторизации при загрузке страницы
  onMount(() => {
    if (browser && $user) {
      goto($user.user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard');
    }
  });

  async function handleRegister(e) {
    e.preventDefault();
    loading = true; 
    error = '';

    if (form.password !== form.password_confirm) {
      error = 'Пароли не совпадают';
      loading = false;
      return;
    }

    try {
      const data = await api.post('/auth/register/', form);
      user.login(data);
      // После успешной регистрации переходим в дашборд
      goto(data.user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard');
    } catch (err) {
      // Обработка ошибок валидации от Django
      const errData = typeof err.message === 'object' ? err.message : {};
      const msg = Object.values(errData).flat().join(', ') || err.message || 'Ошибка регистрации';
      error = msg;
    } finally { 
      loading = false; 
    }
  }
</script>

<h1>Регистрация</h1>
<form on:submit|preventDefault={handleRegister}>
  <input bind:value={form.first_name} placeholder="Имя" required style="margin: 5px 0; padding: 8px; width: 250px;" />
  <br>
  <input bind:value={form.last_name} placeholder="Фамилия" required style="margin: 5px 0; padding: 8px; width: 250px;" />
  <br>
  <input bind:value={form.email} type="email" placeholder="Email" required style="margin: 5px 0; padding: 8px; width: 250px;" />
  <br>
  <input bind:value={form.password} type="password" placeholder="Пароль" required style="margin: 5px 0; padding: 8px; width: 250px;" />
  <br>
  <input bind:value={form.password_confirm} type="password" placeholder="Повторите пароль" required style="margin: 5px 0; padding: 8px; width: 250px;" />
  <br>
  <select bind:value={form.role} style="margin: 10px 0; padding: 8px;">
    <option value="student">Ученик</option>
    <option value="teacher">Учитель</option>
  </select>
  <br>
  {#if error}<p style="color: red;">{error}</p>{/if}
  <button type="submit" disabled={loading} style="padding: 8px 16px; margin-top: 10px; cursor: pointer;">
    {loading ? 'Регистрация...' : 'Зарегистрироваться'}
  </button>
</form>
<p><a href="/login">Уже есть аккаунт? Войти</a></p>