import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadComponent, vue } from './support/load.mjs'

const packages = {
  'unicore-api': { settingIssue: () => null },
  '@primevue/core/api': { FilterMatchMode: { CONTAINS: 'contains' } },
}
const component = (file, globals = {}) => loadComponent('components/' + file, { globals, packages })

test('late image upload never overwrites a newer manual value', async () => {
  let resolve
  const promise = new Promise((r) => (resolve = r))
  const callbacks = []
  const emitted = []
  const props = vue.reactive({ modelValue: 'old', field: { key: 'logo' } })
  const field = component('SettingField.vue', {
    useNuxtApp: () => ({ $t: (k) => k, $uploadImage: () => promise }),
    useId: () => 'test',
    onBeforeUnmount: (fn) => callbacks.push(fn),
  })
  const setup = field.setup(props, { expose: () => {}, emit: (...args) => emitted.push(args) })
  const pending = setup.upload({ target: { files: [{}], value: 'file' } })
  props.modelValue = 'new'
  await vue.nextTick()
  resolve('/late.png')
  await pending
  assert.equal(emitted.filter((e) => e[0] === 'update:modelValue').length, 0)
})

for (const unmount of [false, true]) {
  test(`image upload ${unmount ? 'is ignored after unmount' : 'sets the value on completion'}`, async () => {
    let resolve
    const promise = new Promise((r) => {
      resolve = r
    })
    let dispose
    const emitted = []
    const props = vue.reactive({ modelValue: 'old', field: { key: 'logo' } })
    const field = component('SettingField.vue', {
      useNuxtApp: () => ({ $t: (key) => key, $uploadImage: () => promise }),
      useId: () => 'test',
      onBeforeUnmount: (fn) => {
        dispose = fn
      },
    })
    const setup = field.setup(props, { expose: () => {}, emit: (...args) => emitted.push(args) })
    const pending = setup.upload({ target: { files: [{}], value: 'file' } })
    if (unmount) dispose()
    resolve('/uploaded.png')
    await pending
    assert.equal(emitted.filter((event) => event[0] === 'update:modelValue').length, unmount ? 0 : 1)
    assert.deepEqual(emitted.at(-1), ['uploading', false])
  })
}
