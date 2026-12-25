/*!
 * Becquerel UI for Vue 3 v3.36.0 - resolver for unplugin-vue-components
 * @martin.ivanov.brandcompete/bcq-ui
 * Docs: https://bcq-ui.brandcompete.com/
 * Released under the MIT License.
 */

export interface BcqUiResolverOptions {
  /** Resolve the v-* directives too (default true) */
  directives?: boolean
}

export interface BcqUiComponentResolver {
  type: 'component' | 'directive'
  resolve: (name: string) => { name: string, from: string } | undefined
}

/** Resolves <bc-*> components and the v-* directives to named imports from the package */
export declare function BcqUiResolver (options?: BcqUiResolverOptions): BcqUiComponentResolver[]

export default BcqUiResolver
