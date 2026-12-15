import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::index
* @see app/Http/Controllers/Clinical/PrescriptionController.php:34
* @route '/prescriptions'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/prescriptions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::index
* @see app/Http/Controllers/Clinical/PrescriptionController.php:34
* @route '/prescriptions'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::index
* @see app/Http/Controllers/Clinical/PrescriptionController.php:34
* @route '/prescriptions'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::index
* @see app/Http/Controllers/Clinical/PrescriptionController.php:34
* @route '/prescriptions'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::index
* @see app/Http/Controllers/Clinical/PrescriptionController.php:34
* @route '/prescriptions'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::index
* @see app/Http/Controllers/Clinical/PrescriptionController.php:34
* @route '/prescriptions'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::index
* @see app/Http/Controllers/Clinical/PrescriptionController.php:34
* @route '/prescriptions'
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
* @see \App\Http\Controllers\Clinical\PrescriptionController::store
* @see app/Http/Controllers/Clinical/PrescriptionController.php:69
* @route '/prescriptions'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/prescriptions',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::store
* @see app/Http/Controllers/Clinical/PrescriptionController.php:69
* @route '/prescriptions'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::store
* @see app/Http/Controllers/Clinical/PrescriptionController.php:69
* @route '/prescriptions'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::store
* @see app/Http/Controllers/Clinical/PrescriptionController.php:69
* @route '/prescriptions'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::store
* @see app/Http/Controllers/Clinical/PrescriptionController.php:69
* @route '/prescriptions'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::pdf
* @see app/Http/Controllers/Clinical/PrescriptionController.php:111
* @route '/prescriptions/{prescription}/pdf'
*/
export const pdf = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: pdf.url(args, options),
    method: 'get',
})

pdf.definition = {
    methods: ["get","head"],
    url: '/prescriptions/{prescription}/pdf',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::pdf
* @see app/Http/Controllers/Clinical/PrescriptionController.php:111
* @route '/prescriptions/{prescription}/pdf'
*/
pdf.url = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { prescription: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { prescription: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            prescription: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        prescription: typeof args.prescription === 'object'
        ? args.prescription.id
        : args.prescription,
    }

    return pdf.definition.url
            .replace('{prescription}', parsedArgs.prescription.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::pdf
* @see app/Http/Controllers/Clinical/PrescriptionController.php:111
* @route '/prescriptions/{prescription}/pdf'
*/
pdf.get = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: pdf.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::pdf
* @see app/Http/Controllers/Clinical/PrescriptionController.php:111
* @route '/prescriptions/{prescription}/pdf'
*/
pdf.head = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: pdf.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::pdf
* @see app/Http/Controllers/Clinical/PrescriptionController.php:111
* @route '/prescriptions/{prescription}/pdf'
*/
const pdfForm = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::pdf
* @see app/Http/Controllers/Clinical/PrescriptionController.php:111
* @route '/prescriptions/{prescription}/pdf'
*/
pdfForm.get = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::pdf
* @see app/Http/Controllers/Clinical/PrescriptionController.php:111
* @route '/prescriptions/{prescription}/pdf'
*/
pdfForm.head = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: pdf.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

pdf.form = pdfForm

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::update
* @see app/Http/Controllers/Clinical/PrescriptionController.php:83
* @route '/prescriptions/{prescription}'
*/
export const update = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/prescriptions/{prescription}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::update
* @see app/Http/Controllers/Clinical/PrescriptionController.php:83
* @route '/prescriptions/{prescription}'
*/
update.url = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { prescription: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { prescription: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            prescription: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        prescription: typeof args.prescription === 'object'
        ? args.prescription.id
        : args.prescription,
    }

    return update.definition.url
            .replace('{prescription}', parsedArgs.prescription.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::update
* @see app/Http/Controllers/Clinical/PrescriptionController.php:83
* @route '/prescriptions/{prescription}'
*/
update.patch = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::update
* @see app/Http/Controllers/Clinical/PrescriptionController.php:83
* @route '/prescriptions/{prescription}'
*/
const updateForm = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::update
* @see app/Http/Controllers/Clinical/PrescriptionController.php:83
* @route '/prescriptions/{prescription}'
*/
updateForm.patch = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Clinical\PrescriptionController::destroy
* @see app/Http/Controllers/Clinical/PrescriptionController.php:97
* @route '/prescriptions/{prescription}'
*/
export const destroy = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/prescriptions/{prescription}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::destroy
* @see app/Http/Controllers/Clinical/PrescriptionController.php:97
* @route '/prescriptions/{prescription}'
*/
destroy.url = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { prescription: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { prescription: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            prescription: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        prescription: typeof args.prescription === 'object'
        ? args.prescription.id
        : args.prescription,
    }

    return destroy.definition.url
            .replace('{prescription}', parsedArgs.prescription.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::destroy
* @see app/Http/Controllers/Clinical/PrescriptionController.php:97
* @route '/prescriptions/{prescription}'
*/
destroy.delete = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::destroy
* @see app/Http/Controllers/Clinical/PrescriptionController.php:97
* @route '/prescriptions/{prescription}'
*/
const destroyForm = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\PrescriptionController::destroy
* @see app/Http/Controllers/Clinical/PrescriptionController.php:97
* @route '/prescriptions/{prescription}'
*/
destroyForm.delete = (args: { prescription: number | { id: number } } | [prescription: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const prescriptions = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    pdf: Object.assign(pdf, pdf),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default prescriptions