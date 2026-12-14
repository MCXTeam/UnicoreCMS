import Dialog from 'primevue/dialog'

const FIRST_FIELD =
  'input:not([type=hidden]):not(:disabled):not([readonly]), textarea:not(:disabled):not([readonly]), [contenteditable="true"]'

interface DialogInstance {
  content?: HTMLElement
  container?: HTMLElement
}

const OPENS_ON_FOCUS = '.p-datepicker'

function firstVisibleField(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>(FIRST_FIELD)].find(
    (field) => field.getClientRects().length > 0 && !field.closest(OPENS_ON_FOCUS),
  )
}

export default defineNuxtPlugin(() => {
  const methods = (Dialog as unknown as { methods: { focus: (this: DialogInstance) => void } }).methods
  const libraryFocus = methods.focus

  methods.focus = function (this: DialogInstance) {
    const { content, container } = this
    if (!content || !container || container.querySelector('[autofocus]')) return libraryFocus.call(this)

    const field = firstVisibleField(content)
    if (field) return field.focus({ preventScroll: true })

    container.setAttribute('tabindex', '-1')
    container.focus({ preventScroll: true })
  }
})
