import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Billing\RefundController::store
* @see app/Http/Controllers/Billing/RefundController.php:20
* @route '/refunds'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/refunds',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Billing\RefundController::store
* @see app/Http/Controllers/Billing/RefundController.php:20
* @route '/refunds'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\RefundController::store
* @see app/Http/Controllers/Billing/RefundController.php:20
* @route '/refunds'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\RefundController::store
* @see app/Http/Controllers/Billing/RefundController.php:20
* @route '/refunds'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\RefundController::store
* @see app/Http/Controllers/Billing/RefundController.php:20
* @route '/refunds'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Billing\RefundController::destroy
* @see app/Http/Controllers/Billing/RefundController.php:34
* @route '/refunds/{refund}'
*/
export const destroy = (args: { refund: number | { id: number } } | [refund: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/refunds/{refund}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Billing\RefundController::destroy
* @see app/Http/Controllers/Billing/RefundController.php:34
* @route '/refunds/{refund}'
*/
destroy.url = (args: { refund: number | { id: number } } | [refund: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { refund: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { refund: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            refund: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        refund: typeof args.refund === 'object'
        ? args.refund.id
        : args.refund,
    }

    return destroy.definition.url
            .replace('{refund}', parsedArgs.refund.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\RefundController::destroy
* @see app/Http/Controllers/Billing/RefundController.php:34
* @route '/refunds/{refund}'
*/
destroy.delete = (args: { refund: number | { id: number } } | [refund: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Billing\RefundController::destroy
* @see app/Http/Controllers/Billing/RefundController.php:34
* @route '/refunds/{refund}'
*/
const destroyForm = (args: { refund: number | { id: number } } | [refund: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\RefundController::destroy
* @see app/Http/Controllers/Billing/RefundController.php:34
* @route '/refunds/{refund}'
*/
destroyForm.delete = (args: { refund: number | { id: number } } | [refund: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const refunds = {
    store: Object.assign(store, store),
    destroy: Object.assign(destroy, destroy),
}

export default refunds