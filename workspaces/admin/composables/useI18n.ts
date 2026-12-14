export function useI18n() {
  const { $t: t, $setLocale: setLocale } = useNuxtApp()

  return { t, setLocale }
}
