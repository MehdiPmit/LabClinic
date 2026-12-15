import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\File\FileController::index
* @see app/Http/Controllers/File/FileController.php:32
* @route '/files'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/files',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\File\FileController::index
* @see app/Http/Controllers/File/FileController.php:32
* @route '/files'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\File\FileController::index
* @see app/Http/Controllers/File/FileController.php:32
* @route '/files'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\File\FileController::index
* @see app/Http/Controllers/File/FileController.php:32
* @route '/files'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\File\FileController::index
* @see app/Http/Controllers/File/FileController.php:32
* @route '/files'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\File\FileController::index
* @see app/Http/Controllers/File/FileController.php:32
* @route '/files'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\File\FileController::index
* @see app/Http/Controllers/File/FileController.php:32
* @route '/files'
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
* @see \App\Http\Controllers\File\FileController::store
* @see app/Http/Controllers/File/FileController.php:77
* @route '/files'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/files',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\File\FileController::store
* @see app/Http/Controllers/File/FileController.php:77
* @route '/files'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\File\FileController::store
* @see app/Http/Controllers/File/FileController.php:77
* @route '/files'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\File\FileController::store
* @see app/Http/Controllers/File/FileController.php:77
* @route '/files'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\File\FileController::store
* @see app/Http/Controllers/File/FileController.php:77
* @route '/files'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\File\FileController::destroy
* @see app/Http/Controllers/File/FileController.php:91
* @route '/files/{upload}'
*/
export const destroy = (args: { upload: number | { id: number } } | [upload: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/files/{upload}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\File\FileController::destroy
* @see app/Http/Controllers/File/FileController.php:91
* @route '/files/{upload}'
*/
destroy.url = (args: { upload: number | { id: number } } | [upload: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { upload: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { upload: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            upload: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        upload: typeof args.upload === 'object'
        ? args.upload.id
        : args.upload,
    }

    return destroy.definition.url
            .replace('{upload}', parsedArgs.upload.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\File\FileController::destroy
* @see app/Http/Controllers/File/FileController.php:91
* @route '/files/{upload}'
*/
destroy.delete = (args: { upload: number | { id: number } } | [upload: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\File\FileController::destroy
* @see app/Http/Controllers/File/FileController.php:91
* @route '/files/{upload}'
*/
const destroyForm = (args: { upload: number | { id: number } } | [upload: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\File\FileController::destroy
* @see app/Http/Controllers/File/FileController.php:91
* @route '/files/{upload}'
*/
destroyForm.delete = (args: { upload: number | { id: number } } | [upload: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const files = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    destroy: Object.assign(destroy, destroy),
}

export default files