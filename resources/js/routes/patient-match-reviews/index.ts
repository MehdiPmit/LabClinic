import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::index
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:29
* @route '/patient-match-reviews'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/patient-match-reviews',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::index
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:29
* @route '/patient-match-reviews'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::index
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:29
* @route '/patient-match-reviews'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::index
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:29
* @route '/patient-match-reviews'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::index
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:29
* @route '/patient-match-reviews'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::index
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:29
* @route '/patient-match-reviews'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::index
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:29
* @route '/patient-match-reviews'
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
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::store
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:53
* @route '/patient-match-reviews'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/patient-match-reviews',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::store
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:53
* @route '/patient-match-reviews'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::store
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:53
* @route '/patient-match-reviews'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::store
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:53
* @route '/patient-match-reviews'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::store
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:53
* @route '/patient-match-reviews'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::update
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:70
* @route '/patient-match-reviews/{patientMatchReview}'
*/
export const update = (args: { patientMatchReview: number | { id: number } } | [patientMatchReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/patient-match-reviews/{patientMatchReview}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::update
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:70
* @route '/patient-match-reviews/{patientMatchReview}'
*/
update.url = (args: { patientMatchReview: number | { id: number } } | [patientMatchReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { patientMatchReview: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { patientMatchReview: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            patientMatchReview: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        patientMatchReview: typeof args.patientMatchReview === 'object'
        ? args.patientMatchReview.id
        : args.patientMatchReview,
    }

    return update.definition.url
            .replace('{patientMatchReview}', parsedArgs.patientMatchReview.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::update
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:70
* @route '/patient-match-reviews/{patientMatchReview}'
*/
update.patch = (args: { patientMatchReview: number | { id: number } } | [patientMatchReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::update
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:70
* @route '/patient-match-reviews/{patientMatchReview}'
*/
const updateForm = (args: { patientMatchReview: number | { id: number } } | [patientMatchReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::update
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:70
* @route '/patient-match-reviews/{patientMatchReview}'
*/
updateForm.patch = (args: { patientMatchReview: number | { id: number } } | [patientMatchReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::destroy
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:94
* @route '/patient-match-reviews/{patientMatchReview}'
*/
export const destroy = (args: { patientMatchReview: number | { id: number } } | [patientMatchReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/patient-match-reviews/{patientMatchReview}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::destroy
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:94
* @route '/patient-match-reviews/{patientMatchReview}'
*/
destroy.url = (args: { patientMatchReview: number | { id: number } } | [patientMatchReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { patientMatchReview: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { patientMatchReview: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            patientMatchReview: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        patientMatchReview: typeof args.patientMatchReview === 'object'
        ? args.patientMatchReview.id
        : args.patientMatchReview,
    }

    return destroy.definition.url
            .replace('{patientMatchReview}', parsedArgs.patientMatchReview.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::destroy
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:94
* @route '/patient-match-reviews/{patientMatchReview}'
*/
destroy.delete = (args: { patientMatchReview: number | { id: number } } | [patientMatchReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::destroy
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:94
* @route '/patient-match-reviews/{patientMatchReview}'
*/
const destroyForm = (args: { patientMatchReview: number | { id: number } } | [patientMatchReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Patient\PatientMatchReviewController::destroy
* @see app/Http/Controllers/Patient/PatientMatchReviewController.php:94
* @route '/patient-match-reviews/{patientMatchReview}'
*/
destroyForm.delete = (args: { patientMatchReview: number | { id: number } } | [patientMatchReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const patientMatchReviews = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default patientMatchReviews