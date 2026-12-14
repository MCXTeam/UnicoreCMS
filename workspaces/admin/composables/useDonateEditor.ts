import type { DonateServer } from '~/types/donate'

interface EditableRow {
  id: number | null
}

interface ServerScopeOptions<T> {
  create: string
  update: string
  attached: (form: T) => (string | number)[]
}

interface DonateEditorOptions<T extends EditableRow> {
  url: string
  translationEntity: string
  blank: () => T
  hydrate: (source: Partial<T>) => T
  payload: (form: T) => object
  messages: { created: string; updated: string }
  onSaved: () => void
  fetchDetail?: boolean
  serverScope?: ServerScopeOptions<T>
}

export function useDonateEditor<T extends EditableRow>(options: DonateEditorOptions<T>) {
  const { $api } = useNuxtApp()
  const notify = useNotify()
  const { saving, run } = useSaveAction()
  const translations = useContentTranslations(options.translationEntity)
  const createScope = options.serverScope ? useServerScope(options.serverScope.create) : null
  const updateScope = options.serverScope ? useServerScope(options.serverScope.update) : null

  const form = ref(options.blank()) as Ref<T>
  const visible = ref(false)
  const section = ref('main')
  const opening = ref(false)

  const updating = computed(() => form.value.id !== null)

  function serverChoices(all: DonateServer[]): DonateServer[] {
    const scope = (updating.value ? updateScope : createScope)?.value
    if (!scope || !options.serverScope) return all
    const attached = options.serverScope.attached(form.value)
    return all.filter((server) => scope.includes(server.id) || attached.includes(server.id))
  }

  async function open(row: { id: number } | null = null) {
    opening.value = true
    try {
      const source = row ? (options.fetchDetail === false ? row : (await $api.get(`${options.url}/${row.id}`)).data) : null
      form.value = source ? options.hydrate(source) : options.blank()
      section.value = 'main'
      translations.attach(form.value)
      await translations.load(row ? row.id : null)
      visible.value = true
    } catch (error) {
      notify.error(error)
    } finally {
      opening.value = false
    }
  }

  async function save() {
    const creating = !updating.value
    const done = await run(
      async () => {
        const body = options.payload(form.value)
        if (creating) form.value.id = (await $api.post(options.url, body)).data.id
        else await $api.patch(`${options.url}/${form.value.id}`, body)
        await translations.save(form.value.id as number)
      },
      { success: creating ? options.messages.created : options.messages.updated, failure: 'admin.invalid_data' },
    )
    if (!done) return false
    visible.value = false
    options.onSaved()
    return true
  }

  return { form, visible, section, opening, saving, updating, translations, serverChoices, open, save }
}
