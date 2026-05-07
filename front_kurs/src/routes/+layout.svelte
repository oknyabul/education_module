<script>
  import { user } from '$lib/stores';
  import { goto } from '$app/navigation';

	function handleLogout() {
	user.logout();
	// replaceState: true заменяет текущую запись в истории, чтобы кнопка "Назад" не кидала на закрытые роуты
	goto('/login', { replaceState: true });
	}
</script>

<nav style="padding: 10px; border-bottom: 1px solid #ddd; margin-bottom: 20px; font-family: sans-serif;">
  {#if $user}
    <strong>{$user.user.first_name}</strong> (<span>{$user.user.role === 'teacher' ? 'Учитель' : 'Ученик'}</span>)
    <button onclick={handleLogout} style="margin-left: 15px; cursor: pointer;">Выйти</button>

    {#if $user.user.role === 'student'}
      <a href="/student/dashboard" style="margin-left: 15px;">Дашборд</a>
      <a href="/student/tasks" style="margin-left: 10px;">Мои задания</a>
      <a href="/student/teachers" style="margin-left: 10px;">Мои учителя</a>
      <a href="/bank" style="margin-left: 10px;">Банк заданий</a>
    {:else}
      <a href="/teacher/dashboard" style="margin-left: 15px;">Дашборд</a>
      <a href="/teacher/students" style="margin-left: 10px;">Ученики</a>
      <a href="/teacher/assign" style="margin-left: 10px;">Назначить</a>
      <a href="/teacher/grade" style="margin-left: 10px;">Проверка</a>
      <a href="/assignments/create" style="margin-left: 10px;">Создать</a>
    {/if}
    <a href="/profile" style="margin-left: 10px;">Профиль</a>
  {:else}
    <a href="/login">Войти</a> | <a href="/register">Регистрация</a>
  {/if}
</nav>

<main style="padding: 0 20px; font-family: sans-serif;">
  <slot />
</main>