/**
 * Профиль пользователя в шапке. Авторизации пока нет, поэтому это заглушка:
 * когда появится backend, имя и фамилия будут приходить из сессии.
 */
export const CURRENT_USER = {
  firstName: "Иван",
  lastName: "Иванов",
} as const;

export const CURRENT_USER_NAME = `${CURRENT_USER.firstName} ${CURRENT_USER.lastName}`;
