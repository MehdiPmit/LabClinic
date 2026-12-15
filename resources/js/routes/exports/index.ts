import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Export\ExportController::index
* @see app/Http/Controllers/Export/ExportController.php:31
* @route '/exports'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/exports',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Export\ExportController::index
* @see app/Http/Controllers/Export/ExportController.php:31
* @route '/exports'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Export\ExportController::index
* @see app/Http/Controllers/Export/ExportController.php:31
* @route '/exports'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Export\ExportController::index
* @see app/Http/Controllers/Export/ExportController.php:31
* @route '/exports'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Export\ExportController::index
* @see app/Http/Controllers/Export/ExportController.php:31
* @route '/exports'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Export\ExportController::index
* @see app/Http/Controllers/Export/ExportController.php:31
* @route '/exports'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Export\ExportController::index
* @see app/Http/Controllers/Export/ExportController.php:31
* @route '/exports'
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
* @see \App\Http\Controllers\Export\ExportController::store
* @see app/Http/Controllers/Export/ExportController.php:49
* @route '/exports'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/exports',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Export\ExportController::store
* @see app/Http/Controllers/Export/ExportController.php:49
* @route '/exports'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Export\ExportController::store
* @see app/Http/Controllers/Export/ExportController.php:49
* @route '/exports'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Export\ExportController::store
* @see app/Http/Controllers/Export/ExportController.php:49
* @route '/exports'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Export\ExportController::store
* @see app/Http/Controllers/Export/ExportController.php:49
* @route '/exports'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Export\ExportController::show
* @see app/Http/Controllers/Export/ExportController.php:63
* @route '/exports/{dataProcessingJob}'
*/
export const show = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/exports/{dataProcessingJob}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Export\ExportController::show
* @see app/Http/Controllers/Export/ExportController.php:63
* @route '/exports/{dataProcessingJob}'
*/
show.url = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { dataProcessingJob: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { dataProcessingJob: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            dataProcessingJob: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        dataProcessingJob: typeof args.dataProcessingJob === 'object'
        ? args.dataProcessingJob.id
        : args.dataProcessingJob,
    }

    return show.definition.url
            .replace('{dataProcessingJob}', parsedArgs.dataProcessingJob.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Export\ExportController::show
* @see app/Http/Controllers/Export/ExportController.php:63
* @route '/exports/{dataProcessingJob}'
*/
show.get = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Export\ExportController::show
* @see app/Http/Controllers/Export/ExportController.php:63
* @route '/exports/{dataProcessingJob}'
*/
show.head = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Export\ExportController::show
* @see app/Http/Controllers/Export/ExportController.php:63
* @route '/exports/{dataProcessingJob}'
*/
const showForm = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Export\ExportController::show
* @see app/Http/Controllers/Export/ExportController.php:63
* @route '/exports/{dataProcessingJob}'
*/
showForm.get = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Export\ExportController::show
* @see app/Http/Controllers/Export/ExportController.php:63
* @route '/exports/{dataProcessingJob}'
*/
showForm.head = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\Export\ExportController::download
* @see app/Http/Controllers/Export/ExportController.php:73
* @route '/exports/{dataProcessingJob}/download'
*/
export const download = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

download.definition = {
    methods: ["get","head"],
    url: '/exports/{dataProcessingJob}/download',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Export\ExportController::download
* @see app/Http/Controllers/Export/ExportController.php:73
* @route '/exports/{dataProcessingJob}/download'
*/
download.url = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { dataProcessingJob: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { dataProcessingJob: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            dataProcessingJob: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        dataProcessingJob: typeof args.dataProcessingJob === 'object'
        ? args.dataProcessingJob.id
        : args.dataProcessingJob,
    }

    return download.definition.url
            .replace('{dataProcessingJob}', parsedArgs.dataProcessingJob.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Export\ExportController::download
* @see app/Http/Controllers/Export/ExportController.php:73
* @route '/exports/{dataProcessingJob}/download'
*/
download.get = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Export\ExportController::download
* @see app/Http/Controllers/Export/ExportController.php:73
* @route '/exports/{dataProcessingJob}/download'
*/
download.head = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: download.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Export\ExportController::download
* @see app/Http/Controllers/Export/ExportController.php:73
* @route '/exports/{dataProcessingJob}/download'
*/
const downloadForm = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Export\ExportController::download
* @see app/Http/Controllers/Export/ExportController.php:73
* @route '/exports/{dataProcessingJob}/download'
*/
downloadForm.get = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Export\ExportController::download
* @see app/Http/Controllers/Export/ExportController.php:73
* @route '/exports/{dataProcessingJob}/download'
*/
downloadForm.head = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

download.form = downloadForm

/**
* @see \App\Http\Controllers\Export\ExportController::destroy
* @see app/Http/Controllers/Export/ExportController.php:93
* @route '/exports/{dataProcessingJob}'
*/
export const destroy = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/exports/{dataProcessingJob}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Export\ExportController::destroy
* @see app/Http/Controllers/Export/ExportController.php:93
* @route '/exports/{dataProcessingJob}'
*/
destroy.url = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { dataProcessingJob: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { dataProcessingJob: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            dataProcessingJob: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        dataProcessingJob: typeof args.dataProcessingJob === 'object'
        ? args.dataProcessingJob.id
        : args.dataProcessingJob,
    }

    return destroy.definition.url
            .replace('{dataProcessingJob}', parsedArgs.dataProcessingJob.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Export\ExportController::destroy
* @see app/Http/Controllers/Export/ExportController.php:93
* @route '/exports/{dataProcessingJob}'
*/
destroy.delete = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Export\ExportController::destroy
* @see app/Http/Controllers/Export/ExportController.php:93
* @route '/exports/{dataProcessingJob}'
*/
const destroyForm = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Export\ExportController::destroy
* @see app/Http/Controllers/Export/ExportController.php:93
* @route '/exports/{dataProcessingJob}'
*/
destroyForm.delete = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const exports = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    download: Object.assign(download, download),
    destroy: Object.assign(destroy, destroy),
}

export default exports