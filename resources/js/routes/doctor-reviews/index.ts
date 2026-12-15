import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::index
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:29
* @route '/doctor-reviews'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/doctor-reviews',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::index
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:29
* @route '/doctor-reviews'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::index
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:29
* @route '/doctor-reviews'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::index
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:29
* @route '/doctor-reviews'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::index
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:29
* @route '/doctor-reviews'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::index
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:29
* @route '/doctor-reviews'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::index
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:29
* @route '/doctor-reviews'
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
* @see \App\Http\Controllers\Feedback\DoctorReviewController::store
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:63
* @route '/doctor-reviews'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/doctor-reviews',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::store
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:63
* @route '/doctor-reviews'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::store
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:63
* @route '/doctor-reviews'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::store
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:63
* @route '/doctor-reviews'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::store
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:63
* @route '/doctor-reviews'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::update
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:77
* @route '/doctor-reviews/{doctorReview}'
*/
export const update = (args: { doctorReview: number | { id: number } } | [doctorReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/doctor-reviews/{doctorReview}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::update
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:77
* @route '/doctor-reviews/{doctorReview}'
*/
update.url = (args: { doctorReview: number | { id: number } } | [doctorReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { doctorReview: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { doctorReview: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            doctorReview: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        doctorReview: typeof args.doctorReview === 'object'
        ? args.doctorReview.id
        : args.doctorReview,
    }

    return update.definition.url
            .replace('{doctorReview}', parsedArgs.doctorReview.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::update
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:77
* @route '/doctor-reviews/{doctorReview}'
*/
update.patch = (args: { doctorReview: number | { id: number } } | [doctorReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::update
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:77
* @route '/doctor-reviews/{doctorReview}'
*/
const updateForm = (args: { doctorReview: number | { id: number } } | [doctorReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::update
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:77
* @route '/doctor-reviews/{doctorReview}'
*/
updateForm.patch = (args: { doctorReview: number | { id: number } } | [doctorReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Feedback\DoctorReviewController::destroy
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:91
* @route '/doctor-reviews/{doctorReview}'
*/
export const destroy = (args: { doctorReview: number | { id: number } } | [doctorReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/doctor-reviews/{doctorReview}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::destroy
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:91
* @route '/doctor-reviews/{doctorReview}'
*/
destroy.url = (args: { doctorReview: number | { id: number } } | [doctorReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { doctorReview: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { doctorReview: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            doctorReview: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        doctorReview: typeof args.doctorReview === 'object'
        ? args.doctorReview.id
        : args.doctorReview,
    }

    return destroy.definition.url
            .replace('{doctorReview}', parsedArgs.doctorReview.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::destroy
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:91
* @route '/doctor-reviews/{doctorReview}'
*/
destroy.delete = (args: { doctorReview: number | { id: number } } | [doctorReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::destroy
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:91
* @route '/doctor-reviews/{doctorReview}'
*/
const destroyForm = (args: { doctorReview: number | { id: number } } | [doctorReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Feedback\DoctorReviewController::destroy
* @see app/Http/Controllers/Feedback/DoctorReviewController.php:91
* @route '/doctor-reviews/{doctorReview}'
*/
destroyForm.delete = (args: { doctorReview: number | { id: number } } | [doctorReview: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const doctorReviews = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default doctorReviews