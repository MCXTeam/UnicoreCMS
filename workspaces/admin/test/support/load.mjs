import { readFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const require = createRequire(new URL('../../package.json', import.meta.url))
const ts = require('typescript')
const { parse, compileScript } = require('vue/compiler-sfc')
const { transformSync } = createRequire(new URL('../../../server/package.json', import.meta.url))('esbuild')

export const vue = require('vue')
export const root = fileURLToPath(new URL('../../', import.meta.url))

function resolveFile(from, specifier) {
  const base = specifier.startsWith('~/') ? join(root, specifier.slice(2)) : normalize(join(dirname(from), specifier))
  return ['.ts', '/index.ts'].map((suffix) => base + suffix).find((file) => existsSync(file))
}

function createRequireFor(file, { overrides, packages, loadFile }) {
  return (specifier) => {
    if (specifier in overrides) return overrides[specifier]
    if (specifier.startsWith('~/') || specifier.startsWith('.')) {
      const target = resolveFile(file, specifier)
      return target ? loadFile(target) : {}
    }
    return packages[specifier] ?? {}
  }
}

export function createLoader({ globals = {}, packages = {}, overrides = {}, autoImports = {} } = {}) {
  const cache = new Map()
  const context = { ...vue, ...globals }
  const options = { overrides, packages, loadFile }
  for (const [name, path] of Object.entries(autoImports)) {
    context[name] = (...args) => load(path)[name](...args)
  }
  function loadFile(file) {
    if (cache.has(file)) return cache.get(file)
    const { outputText } = ts.transpileModule(readFileSync(file, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    })
    const exports = {}
    cache.set(file, exports)
    vm.runInNewContext(outputText, { ...context, exports, require: createRequireFor(file, options) })
    return exports
  }
  function load(path) {
    return loadFile(join(root, path))
  }
  return load
}

export function loadComponent(path, { globals = {}, packages = {} } = {}) {
  const file = join(root, path)
  const { descriptor } = parse(readFileSync(file, 'utf8'))
  const source = descriptor.scriptSetup ? compileScript(descriptor, { id: 'test' }).content : descriptor.script.content
  const code = transformSync(source, { loader: 'ts', format: 'cjs' }).code
  const module = { exports: {} }
  const localRequire = (specifier) => (specifier === 'vue' ? vue : (packages[specifier] ?? {}))
  vm.runInNewContext(code, { ...vue, ...globals, module, exports: module.exports, require: localRequire })
  return module.exports.default
}
