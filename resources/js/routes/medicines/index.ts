import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Clinical\MedicineController::index
* @see app/Http/Controllers/Clinical/MedicineController.php:26
* @route '/medicines'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/medicines',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Clinical\MedicineController::index
* @see app/Http/Controllers/Clinical/MedicineController.php:26
* @route '/medicines'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\MedicineController::index
* @see app/Http/Controllers/Clinical/MedicineController.php:26
* @route '/medicines'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\MedicineController::index
* @see app/Http/Controllers/Clinical/MedicineController.php:26
* @route '/medicines'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Clinical\MedicineController::index
* @see app/Http/Controllers/Clinical/MedicineController.php:26
* @route '/medicines'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\MedicineController::index
* @see app/Http/Controllers/Clinical/MedicineController.php:26
* @route '/medicines'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\MedicineController::index
* @see app/Http/Controllers/Clinical/MedicineController.php:26
* @route '/medicines'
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
* @see \App\Http\Controllers\Clinical\MedicineController::store
* @see app/Http/Controllers/Clinical/MedicineController.php:46
* @route '/medicines'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/medicines',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Clinical\MedicineController::store
* @see app/Http/Controllers/Clinical/MedicineController.php:46
* @route '/medicines'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\MedicineController::store
* @see app/Http/Controllers/Clinical/MedicineController.php:46
* @route '/medicines'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\MedicineController::store
* @see app/Http/Controllers/Clinical/MedicineController.php:46
* @route '/medicines'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\MedicineController::store
* @see app/Http/Controllers/Clinical/MedicineController.php:46
* @route '/medicines'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Clinical\MedicineController::update
* @see app/Http/Controllers/Clinical/MedicineController.php:60
* @route '/medicines/{medicine}'
*/
export const update = (args: { medicine: number | { id: number } } | [medicine: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/medicines/{medicine}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Clinical\MedicineController::update
* @see app/Http/Controllers/Clinical/MedicineController.php:60
* @route '/medicines/{medicine}'
*/
update.url = (args: { medicine: number | { id: number } } | [medicine: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { medicine: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { medicine: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            medicine: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        medicine: typeof args.medicine === 'object'
        ? args.medicine.id
        : args.medicine,
    }

    return update.definition.url
            .replace('{medicine}', parsedArgs.medicine.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\MedicineController::update
* @see app/Http/Controllers/Clinical/MedicineController.php:60
* @route '/medicines/{medicine}'
*/
update.patch = (args: { medicine: number | { id: number } } | [medicine: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Clinical\MedicineController::update
* @see app/Http/Controllers/Clinical/MedicineController.php:60
* @route '/medicines/{medicine}'
*/
const updateForm = (args: { medicine: number | { id: number } } | [medicine: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\MedicineController::update
* @see app/Http/Controllers/Clinical/MedicineController.php:60
* @route '/medicines/{medicine}'
*/
updateForm.patch = (args: { medicine: number | { id: number } } | [medicine: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Clinical\MedicineController::destroy
* @see app/Http/Controllers/Clinical/MedicineController.php:74
* @route '/medicines/{medicine}'
*/
export const destroy = (args: { medicine: number | { id: number } } | [medicine: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/medicines/{medicine}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Clinical\MedicineController::destroy
* @see app/Http/Controllers/Clinical/MedicineController.php:74
* @route '/medicines/{medicine}'
*/
destroy.url = (args: { medicine: number | { id: number } } | [medicine: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { medicine: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { medicine: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            medicine: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        medicine: typeof args.medicine === 'object'
        ? args.medicine.id
        : args.medicine,
    }

    return destroy.definition.url
            .replace('{medicine}', parsedArgs.medicine.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\MedicineController::destroy
* @see app/Http/Controllers/Clinical/MedicineController.php:74
* @route '/medicines/{medicine}'
*/
destroy.delete = (args: { medicine: number | { id: number } } | [medicine: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Clinical\MedicineController::destroy
* @see app/Http/Controllers/Clinical/MedicineController.php:74
* @route '/medicines/{medicine}'
*/
const destroyForm = (args: { medicine: number | { id: number } } | [medicine: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\MedicineController::destroy
* @see app/Http/Controllers/Clinical/MedicineController.php:74
* @route '/medicines/{medicine}'
*/
destroyForm.delete = (args: { medicine: number | { id: number } } | [medicine: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const medicines = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default medicines