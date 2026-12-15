import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::index
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:41
* @route '/activity'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/activity',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::index
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:41
* @route '/activity'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::index
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:41
* @route '/activity'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::index
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:41
* @route '/activity'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::index
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:41
* @route '/activity'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::index
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:41
* @route '/activity'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::index
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:41
* @route '/activity'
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
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::storeExport
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:128
* @route '/activity/export'
*/
export const storeExport = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeExport.url(options),
    method: 'post',
})

storeExport.definition = {
    methods: ["post"],
    url: '/activity/export',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::storeExport
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:128
* @route '/activity/export'
*/
storeExport.url = (options?: RouteQueryOptions) => {
    return storeExport.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::storeExport
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:128
* @route '/activity/export'
*/
storeExport.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeExport.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::storeExport
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:128
* @route '/activity/export'
*/
const storeExportForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeExport.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::storeExport
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:128
* @route '/activity/export'
*/
storeExportForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeExport.url(options),
    method: 'post',
})

storeExport.form = storeExportForm

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::storeImport
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:140
* @route '/activity/import'
*/
export const storeImport = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeImport.url(options),
    method: 'post',
})

storeImport.definition = {
    methods: ["post"],
    url: '/activity/import',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::storeImport
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:140
* @route '/activity/import'
*/
storeImport.url = (options?: RouteQueryOptions) => {
    return storeImport.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::storeImport
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:140
* @route '/activity/import'
*/
storeImport.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeImport.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::storeImport
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:140
* @route '/activity/import'
*/
const storeImportForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeImport.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::storeImport
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:140
* @route '/activity/import'
*/
storeImportForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeImport.url(options),
    method: 'post',
})

storeImport.form = storeImportForm

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::template
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:175
* @route '/activity/import/template/{entity}'
*/
export const template = (args: { entity: string | number } | [entity: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: template.url(args, options),
    method: 'get',
})

template.definition = {
    methods: ["get","head"],
    url: '/activity/import/template/{entity}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::template
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:175
* @route '/activity/import/template/{entity}'
*/
template.url = (args: { entity: string | number } | [entity: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { entity: args }
    }

    if (Array.isArray(args)) {
        args = {
            entity: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        entity: args.entity,
    }

    return template.definition.url
            .replace('{entity}', parsedArgs.entity.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::template
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:175
* @route '/activity/import/template/{entity}'
*/
template.get = (args: { entity: string | number } | [entity: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: template.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::template
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:175
* @route '/activity/import/template/{entity}'
*/
template.head = (args: { entity: string | number } | [entity: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: template.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::template
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:175
* @route '/activity/import/template/{entity}'
*/
const templateForm = (args: { entity: string | number } | [entity: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: template.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::template
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:175
* @route '/activity/import/template/{entity}'
*/
templateForm.get = (args: { entity: string | number } | [entity: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: template.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::template
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:175
* @route '/activity/import/template/{entity}'
*/
templateForm.head = (args: { entity: string | number } | [entity: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: template.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

template.form = templateForm

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::events
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:107
* @route '/activity/{dataProcessingJob}/events'
*/
export const events = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: events.url(args, options),
    method: 'get',
})

events.definition = {
    methods: ["get","head"],
    url: '/activity/{dataProcessingJob}/events',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::events
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:107
* @route '/activity/{dataProcessingJob}/events'
*/
events.url = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return events.definition.url
            .replace('{dataProcessingJob}', parsedArgs.dataProcessingJob.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::events
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:107
* @route '/activity/{dataProcessingJob}/events'
*/
events.get = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: events.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::events
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:107
* @route '/activity/{dataProcessingJob}/events'
*/
events.head = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: events.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::events
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:107
* @route '/activity/{dataProcessingJob}/events'
*/
const eventsForm = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: events.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::events
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:107
* @route '/activity/{dataProcessingJob}/events'
*/
eventsForm.get = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: events.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::events
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:107
* @route '/activity/{dataProcessingJob}/events'
*/
eventsForm.head = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: events.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

events.form = eventsForm

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::show
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:82
* @route '/activity/{dataProcessingJob}'
*/
export const show = (args: { dataProcessingJob: string | number } | [dataProcessingJob: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/activity/{dataProcessingJob}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::show
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:82
* @route '/activity/{dataProcessingJob}'
*/
show.url = (args: { dataProcessingJob: string | number } | [dataProcessingJob: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { dataProcessingJob: args }
    }

    if (Array.isArray(args)) {
        args = {
            dataProcessingJob: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        dataProcessingJob: args.dataProcessingJob,
    }

    return show.definition.url
            .replace('{dataProcessingJob}', parsedArgs.dataProcessingJob.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::show
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:82
* @route '/activity/{dataProcessingJob}'
*/
show.get = (args: { dataProcessingJob: string | number } | [dataProcessingJob: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::show
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:82
* @route '/activity/{dataProcessingJob}'
*/
show.head = (args: { dataProcessingJob: string | number } | [dataProcessingJob: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::show
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:82
* @route '/activity/{dataProcessingJob}'
*/
const showForm = (args: { dataProcessingJob: string | number } | [dataProcessingJob: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::show
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:82
* @route '/activity/{dataProcessingJob}'
*/
showForm.get = (args: { dataProcessingJob: string | number } | [dataProcessingJob: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::show
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:82
* @route '/activity/{dataProcessingJob}'
*/
showForm.head = (args: { dataProcessingJob: string | number } | [dataProcessingJob: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::cancel
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:193
* @route '/activity/{dataProcessingJob}/cancel'
*/
export const cancel = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

cancel.definition = {
    methods: ["post"],
    url: '/activity/{dataProcessingJob}/cancel',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::cancel
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:193
* @route '/activity/{dataProcessingJob}/cancel'
*/
cancel.url = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return cancel.definition.url
            .replace('{dataProcessingJob}', parsedArgs.dataProcessingJob.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::cancel
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:193
* @route '/activity/{dataProcessingJob}/cancel'
*/
cancel.post = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::cancel
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:193
* @route '/activity/{dataProcessingJob}/cancel'
*/
const cancelForm = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::cancel
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:193
* @route '/activity/{dataProcessingJob}/cancel'
*/
cancelForm.post = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
})

cancel.form = cancelForm

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::retry
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:207
* @route '/activity/{dataProcessingJob}/retry'
*/
export const retry = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: retry.url(args, options),
    method: 'post',
})

retry.definition = {
    methods: ["post"],
    url: '/activity/{dataProcessingJob}/retry',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::retry
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:207
* @route '/activity/{dataProcessingJob}/retry'
*/
retry.url = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return retry.definition.url
            .replace('{dataProcessingJob}', parsedArgs.dataProcessingJob.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::retry
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:207
* @route '/activity/{dataProcessingJob}/retry'
*/
retry.post = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: retry.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::retry
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:207
* @route '/activity/{dataProcessingJob}/retry'
*/
const retryForm = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: retry.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::retry
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:207
* @route '/activity/{dataProcessingJob}/retry'
*/
retryForm.post = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: retry.url(args, options),
    method: 'post',
})

retry.form = retryForm

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::duplicate
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:221
* @route '/activity/{dataProcessingJob}/duplicate'
*/
export const duplicate = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: duplicate.url(args, options),
    method: 'post',
})

duplicate.definition = {
    methods: ["post"],
    url: '/activity/{dataProcessingJob}/duplicate',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::duplicate
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:221
* @route '/activity/{dataProcessingJob}/duplicate'
*/
duplicate.url = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return duplicate.definition.url
            .replace('{dataProcessingJob}', parsedArgs.dataProcessingJob.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::duplicate
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:221
* @route '/activity/{dataProcessingJob}/duplicate'
*/
duplicate.post = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: duplicate.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::duplicate
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:221
* @route '/activity/{dataProcessingJob}/duplicate'
*/
const duplicateForm = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: duplicate.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::duplicate
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:221
* @route '/activity/{dataProcessingJob}/duplicate'
*/
duplicateForm.post = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: duplicate.url(args, options),
    method: 'post',
})

duplicate.form = duplicateForm

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::destroy
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:231
* @route '/activity/{dataProcessingJob}'
*/
export const destroy = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/activity/{dataProcessingJob}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::destroy
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:231
* @route '/activity/{dataProcessingJob}'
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
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::destroy
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:231
* @route '/activity/{dataProcessingJob}'
*/
destroy.delete = (args: { dataProcessingJob: number | { id: number } } | [dataProcessingJob: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::destroy
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:231
* @route '/activity/{dataProcessingJob}'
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
* @see \App\Http\Controllers\DataProcessingJob\ActivityController::destroy
* @see app/Http/Controllers/DataProcessingJob/ActivityController.php:231
* @route '/activity/{dataProcessingJob}'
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

const activity = {
    index: Object.assign(index, index),
    storeExport: Object.assign(storeExport, storeExport),
    storeImport: Object.assign(storeImport, storeImport),
    template: Object.assign(template, template),
    events: Object.assign(events, events),
    show: Object.assign(show, show),
    cancel: Object.assign(cancel, cancel),
    retry: Object.assign(retry, retry),
    duplicate: Object.assign(duplicate, duplicate),
    destroy: Object.assign(destroy, destroy),
}

export default activity