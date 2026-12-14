import { DATE_FORMAT, DATE_TIME_FORMAT } from '~/constants/formats'

type DateInput = string | number | Date | null | undefined

export function useFormat() {
  const { $moment, $utils } = useNuxtApp()

  const date = (value: DateInput, format = DATE_FORMAT) => (value ? $moment(value).format(format) : '')
  const dateTime = (value: DateInput, format = DATE_TIME_FORMAT) => date(value, format)
  const relative = (value: DateInput) => (value ? $moment(value).fromNow() : '')
  const money = (value: number, kind: 'real' | 'virtual' | 'ingame' = 'real', sale?: number) => $utils.formatCurrency(kind, value, sale)

  return { date, dateTime, relative, money }
}
