import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Feedback\ComplaintController::index
* @see app/Http/Controllers/Feedback/ComplaintController.php:29
* @route '/complaints'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/complaints',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::index
* @see app/Http/Controllers/Feedback/ComplaintController.php:29
* @route '/complaints'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::index
* @see app/Http/Controllers/Feedback/ComplaintController.php:29
* @route '/complaints'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::index
* @see app/Http/Controllers/Feedback/ComplaintController.php:29
* @route '/complaints'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::index
* @see app/Http/Controllers/Feedback/ComplaintController.php:29
* @route '/complaints'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::index
* @see app/Http/Controllers/Feedback/ComplaintController.php:29
* @route '/complaints'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::index
* @see app/Http/Controllers/Feedback/ComplaintController.php:29
* @route '/complaints'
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
* @see \App\Http\Controllers\Feedback\ComplaintController::store
* @see app/Http/Controllers/Feedback/ComplaintController.php:62
* @route '/complaints'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/complaints',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::store
* @see app/Http/Controllers/Feedback/ComplaintController.php:62
* @route '/complaints'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::store
* @see app/Http/Controllers/Feedback/ComplaintController.php:62
* @route '/complaints'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::store
* @see app/Http/Controllers/Feedback/ComplaintController.php:62
* @route '/complaints'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::store
* @see app/Http/Controllers/Feedback/ComplaintController.php:62
* @route '/complaints'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::update
* @see app/Http/Controllers/Feedback/ComplaintController.php:76
* @route '/complaints/{complaint}'
*/
export const update = (args: { complaint: number | { id: number } } | [complaint: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/complaints/{complaint}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::update
* @see app/Http/Controllers/Feedback/ComplaintController.php:76
* @route '/complaints/{complaint}'
*/
update.url = (args: { complaint: number | { id: number } } | [complaint: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { complaint: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { complaint: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            complaint: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        complaint: typeof args.complaint === 'object'
        ? args.complaint.id
        : args.complaint,
    }

    return update.definition.url
            .replace('{complaint}', parsedArgs.complaint.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::update
* @see app/Http/Controllers/Feedback/ComplaintController.php:76
* @route '/complaints/{complaint}'
*/
update.patch = (args: { complaint: number | { id: number } } | [complaint: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::update
* @see app/Http/Controllers/Feedback/ComplaintController.php:76
* @route '/complaints/{complaint}'
*/
const updateForm = (args: { complaint: number | { id: number } } | [complaint: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::update
* @see app/Http/Controllers/Feedback/ComplaintController.php:76
* @route '/complaints/{complaint}'
*/
updateForm.patch = (args: { complaint: number | { id: number } } | [complaint: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Feedback\ComplaintController::destroy
* @see app/Http/Controllers/Feedback/ComplaintController.php:90
* @route '/complaints/{complaint}'
*/
export const destroy = (args: { complaint: number | { id: number } } | [complaint: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/complaints/{complaint}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::destroy
* @see app/Http/Controllers/Feedback/ComplaintController.php:90
* @route '/complaints/{complaint}'
*/
destroy.url = (args: { complaint: number | { id: number } } | [complaint: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { complaint: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { complaint: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            complaint: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        complaint: typeof args.complaint === 'object'
        ? args.complaint.id
        : args.complaint,
    }

    return destroy.definition.url
            .replace('{complaint}', parsedArgs.complaint.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::destroy
* @see app/Http/Controllers/Feedback/ComplaintController.php:90
* @route '/complaints/{complaint}'
*/
destroy.delete = (args: { complaint: number | { id: number } } | [complaint: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::destroy
* @see app/Http/Controllers/Feedback/ComplaintController.php:90
* @route '/complaints/{complaint}'
*/
const destroyForm = (args: { complaint: number | { id: number } } | [complaint: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Feedback\ComplaintController::destroy
* @see app/Http/Controllers/Feedback/ComplaintController.php:90
* @route '/complaints/{complaint}'
*/
destroyForm.delete = (args: { complaint: number | { id: number } } | [complaint: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const complaints = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default complaints