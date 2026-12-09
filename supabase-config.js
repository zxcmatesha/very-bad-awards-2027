// Публичные настройки Supabase для браузера.
// Здесь разрешено хранить только Project URL и Publishable/anon public key.
// НИКОГДА не вставляй сюда service_role или secret key.
window.SUPABASE_CONFIG = {
  url: "https://wnmlclnmojxoozsbjjil.supabase.co",
  publishableKey: "sb_publishable_QCfnw9FQ7h8lNmJf3R5p-Q_MY3TKj8M",
  siteUrl: "https://zxcmatesha.github.io/very-bad-awards-2027/" // Для VS Code Live Server; после публикации замени на GitHub Pages URL
};

window.SUPABASE_BUCKETS = {
  photos: "nominee-photos",
  videos: "nominee-videos1"
};
