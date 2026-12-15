import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Clinical\FollowUpController::index
* @see app/Http/Controllers/Clinical/FollowUpController.php:29
* @route '/follow-ups'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/follow-ups',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::index
* @see app/Http/Controllers/Clinical/FollowUpController.php:29
* @route '/follow-ups'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::index
* @see app/Http/Controllers/Clinical/FollowUpController.php:29
* @route '/follow-ups'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::index
* @see app/Http/Controllers/Clinical/FollowUpController.php:29
* @route '/follow-ups'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::index
* @see app/Http/Controllers/Clinical/FollowUpController.php:29
* @route '/follow-ups'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::index
* @see app/Http/Controllers/Clinical/FollowUpController.php:29
* @route '/follow-ups'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::index
* @see app/Http/Controllers/Clinical/FollowUpController.php:29
* @route '/follow-ups'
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
* @see \App\Http\Controllers\Clinical\FollowUpController::store
* @see app/Http/Controllers/Clinical/FollowUpController.php:51
* @route '/follow-ups'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/follow-ups',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::store
* @see app/Http/Controllers/Clinical/FollowUpController.php:51
* @route '/follow-ups'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::store
* @see app/Http/Controllers/Clinical/FollowUpController.php:51
* @route '/follow-ups'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::store
* @see app/Http/Controllers/Clinical/FollowUpController.php:51
* @route '/follow-ups'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::store
* @see app/Http/Controllers/Clinical/FollowUpController.php:51
* @route '/follow-ups'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::update
* @see app/Http/Controllers/Clinical/FollowUpController.php:65
* @route '/follow-ups/{followUp}'
*/
export const update = (args: { followUp: number | { id: number } } | [followUp: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/follow-ups/{followUp}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::update
* @see app/Http/Controllers/Clinical/FollowUpController.php:65
* @route '/follow-ups/{followUp}'
*/
update.url = (args: { followUp: number | { id: number } } | [followUp: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { followUp: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { followUp: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            followUp: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        followUp: typeof args.followUp === 'object'
        ? args.followUp.id
        : args.followUp,
    }

    return update.definition.url
            .replace('{followUp}', parsedArgs.followUp.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::update
* @see app/Http/Controllers/Clinical/FollowUpController.php:65
* @route '/follow-ups/{followUp}'
*/
update.patch = (args: { followUp: number | { id: number } } | [followUp: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::update
* @see app/Http/Controllers/Clinical/FollowUpController.php:65
* @route '/follow-ups/{followUp}'
*/
const updateForm = (args: { followUp: number | { id: number } } | [followUp: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::update
* @see app/Http/Controllers/Clinical/FollowUpController.php:65
* @route '/follow-ups/{followUp}'
*/
updateForm.patch = (args: { followUp: number | { id: number } } | [followUp: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Clinical\FollowUpController::destroy
* @see app/Http/Controllers/Clinical/FollowUpController.php:79
* @route '/follow-ups/{followUp}'
*/
export const destroy = (args: { followUp: number | { id: number } } | [followUp: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/follow-ups/{followUp}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::destroy
* @see app/Http/Controllers/Clinical/FollowUpController.php:79
* @route '/follow-ups/{followUp}'
*/
destroy.url = (args: { followUp: number | { id: number } } | [followUp: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { followUp: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { followUp: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            followUp: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        followUp: typeof args.followUp === 'object'
        ? args.followUp.id
        : args.followUp,
    }

    return destroy.definition.url
            .replace('{followUp}', parsedArgs.followUp.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::destroy
* @see app/Http/Controllers/Clinical/FollowUpController.php:79
* @route '/follow-ups/{followUp}'
*/
destroy.delete = (args: { followUp: number | { id: number } } | [followUp: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::destroy
* @see app/Http/Controllers/Clinical/FollowUpController.php:79
* @route '/follow-ups/{followUp}'
*/
const destroyForm = (args: { followUp: number | { id: number } } | [followUp: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\FollowUpController::destroy
* @see app/Http/Controllers/Clinical/FollowUpController.php:79
* @route '/follow-ups/{followUp}'
*/
destroyForm.delete = (args: { followUp: number | { id: number } } | [followUp: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const followUps = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default followUps