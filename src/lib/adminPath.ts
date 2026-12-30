/** True for /admin, /admin/, /Admin and #/admin, so every spelling of the address opens the admin. */
export const isAdminPath = (): boolean =>
  typeof window !== 'undefined' &&
  (/^\/admin\/*$/i.test(window.location.pathname) || /^#\/?admin\/*$/i.test(window.location.hash));
