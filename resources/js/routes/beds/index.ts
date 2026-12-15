import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Room\BedController::store
* @see app/Http/Controllers/Room/BedController.php:21
* @route '/beds'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/beds',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Room\BedController::store
* @see app/Http/Controllers/Room/BedController.php:21
* @route '/beds'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\BedController::store
* @see app/Http/Controllers/Room/BedController.php:21
* @route '/beds'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\BedController::store
* @see app/Http/Controllers/Room/BedController.php:21
* @route '/beds'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\BedController::store
* @see app/Http/Controllers/Room/BedController.php:21
* @route '/beds'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Room\BedController::update
* @see app/Http/Controllers/Room/BedController.php:35
* @route '/beds/{bed}'
*/
export const update = (args: { bed: number | { id: number } } | [bed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/beds/{bed}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Room\BedController::update
* @see app/Http/Controllers/Room/BedController.php:35
* @route '/beds/{bed}'
*/
update.url = (args: { bed: number | { id: number } } | [bed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { bed: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { bed: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            bed: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        bed: typeof args.bed === 'object'
        ? args.bed.id
        : args.bed,
    }

    return update.definition.url
            .replace('{bed}', parsedArgs.bed.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\BedController::update
* @see app/Http/Controllers/Room/BedController.php:35
* @route '/beds/{bed}'
*/
update.patch = (args: { bed: number | { id: number } } | [bed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Room\BedController::update
* @see app/Http/Controllers/Room/BedController.php:35
* @route '/beds/{bed}'
*/
const updateForm = (args: { bed: number | { id: number } } | [bed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\BedController::update
* @see app/Http/Controllers/Room/BedController.php:35
* @route '/beds/{bed}'
*/
updateForm.patch = (args: { bed: number | { id: number } } | [bed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Room\BedController::destroy
* @see app/Http/Controllers/Room/BedController.php:49
* @route '/beds/{bed}'
*/
export const destroy = (args: { bed: number | { id: number } } | [bed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/beds/{bed}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Room\BedController::destroy
* @see app/Http/Controllers/Room/BedController.php:49
* @route '/beds/{bed}'
*/
destroy.url = (args: { bed: number | { id: number } } | [bed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { bed: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { bed: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            bed: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        bed: typeof args.bed === 'object'
        ? args.bed.id
        : args.bed,
    }

    return destroy.definition.url
            .replace('{bed}', parsedArgs.bed.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\BedController::destroy
* @see app/Http/Controllers/Room/BedController.php:49
* @route '/beds/{bed}'
*/
destroy.delete = (args: { bed: number | { id: number } } | [bed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Room\BedController::destroy
* @see app/Http/Controllers/Room/BedController.php:49
* @route '/beds/{bed}'
*/
const destroyForm = (args: { bed: number | { id: number } } | [bed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\BedController::destroy
* @see app/Http/Controllers/Room/BedController.php:49
* @route '/beds/{bed}'
*/
destroyForm.delete = (args: { bed: number | { id: number } } | [bed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const beds = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default beds