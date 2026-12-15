import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/sales',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\Billing\BillController::update
* @see app/Http/Controllers/Billing/BillController.php:123
* @route '/sales/{billItem}'
*/
export const update = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/sales/{billItem}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Billing\BillController::update
* @see app/Http/Controllers/Billing/BillController.php:123
* @route '/sales/{billItem}'
*/
update.url = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { billItem: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { billItem: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            billItem: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        billItem: typeof args.billItem === 'object'
        ? args.billItem.id
        : args.billItem,
    }

    return update.definition.url
            .replace('{billItem}', parsedArgs.billItem.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::update
* @see app/Http/Controllers/Billing/BillController.php:123
* @route '/sales/{billItem}'
*/
update.patch = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Billing\BillController::update
* @see app/Http/Controllers/Billing/BillController.php:123
* @route '/sales/{billItem}'
*/
const updateForm = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::update
* @see app/Http/Controllers/Billing/BillController.php:123
* @route '/sales/{billItem}'
*/
updateForm.patch = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\Billing\BillController::destroy
* @see app/Http/Controllers/Billing/BillController.php:137
* @route '/sales/{billItem}'
*/
export const destroy = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/sales/{billItem}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Billing\BillController::destroy
* @see app/Http/Controllers/Billing/BillController.php:137
* @route '/sales/{billItem}'
*/
destroy.url = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { billItem: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { billItem: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            billItem: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        billItem: typeof args.billItem === 'object'
        ? args.billItem.id
        : args.billItem,
    }

    return destroy.definition.url
            .replace('{billItem}', parsedArgs.billItem.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::destroy
* @see app/Http/Controllers/Billing/BillController.php:137
* @route '/sales/{billItem}'
*/
destroy.delete = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Billing\BillController::destroy
* @see app/Http/Controllers/Billing/BillController.php:137
* @route '/sales/{billItem}'
*/
const destroyForm = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::destroy
* @see app/Http/Controllers/Billing/BillController.php:137
* @route '/sales/{billItem}'
*/
destroyForm.delete = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const sales = {
    index: Object.assign(index, index),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default sales