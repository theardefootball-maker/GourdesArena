import { translations, type TranslationKey } from './i18n'
import { useStore } from './store'

export function useT() {
  const { lang } = useStore()
  const dict = translations[lang]
  return (key: TranslationKey) => dict[key] ?? key
}
