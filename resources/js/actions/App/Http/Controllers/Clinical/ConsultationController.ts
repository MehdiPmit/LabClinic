import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Clinical\ConsultationController::index
* @see app/Http/Controllers/Clinical/ConsultationController.php:40
* @route '/consultations'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/consultations',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::index
* @see app/Http/Controllers/Clinical/ConsultationController.php:40
* @route '/consultations'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::index
* @see app/Http/Controllers/Clinical/ConsultationController.php:40
* @route '/consultations'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::index
* @see app/Http/Controllers/Clinical/ConsultationController.php:40
* @route '/consultations'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::index
* @see app/Http/Controllers/Clinical/ConsultationController.php:40
* @route '/consultations'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::index
* @see app/Http/Controllers/Clinical/ConsultationController.php:40
* @route '/consultations'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::index
* @see app/Http/Controllers/Clinical/ConsultationController.php:40
* @route '/consultations'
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
* @see \App\Http\Controllers\Clinical\ConsultationController::store
* @see app/Http/Controllers/Clinical/ConsultationController.php:115
* @route '/consultations'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/consultations',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::store
* @see app/Http/Controllers/Clinical/ConsultationController.php:115
* @route '/consultations'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::store
* @see app/Http/Controllers/Clinical/ConsultationController.php:115
* @route '/consultations'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::store
* @see app/Http/Controllers/Clinical/ConsultationController.php:115
* @route '/consultations'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::store
* @see app/Http/Controllers/Clinical/ConsultationController.php:115
* @route '/consultations'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::transitionAppointment
* @see app/Http/Controllers/Clinical/ConsultationController.php:143
* @route '/consultations/appointments/{appointment}/transition'
*/
export const transitionAppointment = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transitionAppointment.url(args, options),
    method: 'post',
})

transitionAppointment.definition = {
    methods: ["post"],
    url: '/consultations/appointments/{appointment}/transition',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::transitionAppointment
* @see app/Http/Controllers/Clinical/ConsultationController.php:143
* @route '/consultations/appointments/{appointment}/transition'
*/
transitionAppointment.url = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { appointment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        appointment: typeof args.appointment === 'object'
        ? args.appointment.id
        : args.appointment,
    }

    return transitionAppointment.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::transitionAppointment
* @see app/Http/Controllers/Clinical/ConsultationController.php:143
* @route '/consultations/appointments/{appointment}/transition'
*/
transitionAppointment.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transitionAppointment.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::transitionAppointment
* @see app/Http/Controllers/Clinical/ConsultationController.php:143
* @route '/consultations/appointments/{appointment}/transition'
*/
const transitionAppointmentForm = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: transitionAppointment.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::transitionAppointment
* @see app/Http/Controllers/Clinical/ConsultationController.php:143
* @route '/consultations/appointments/{appointment}/transition'
*/
transitionAppointmentForm.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: transitionAppointment.url(args, options),
    method: 'post',
})

transitionAppointment.form = transitionAppointmentForm

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::update
* @see app/Http/Controllers/Clinical/ConsultationController.php:129
* @route '/consultations/{consultation}'
*/
export const update = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/consultations/{consultation}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::update
* @see app/Http/Controllers/Clinical/ConsultationController.php:129
* @route '/consultations/{consultation}'
*/
update.url = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { consultation: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { consultation: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            consultation: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        consultation: typeof args.consultation === 'object'
        ? args.consultation.id
        : args.consultation,
    }

    return update.definition.url
            .replace('{consultation}', parsedArgs.consultation.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::update
* @see app/Http/Controllers/Clinical/ConsultationController.php:129
* @route '/consultations/{consultation}'
*/
update.patch = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::update
* @see app/Http/Controllers/Clinical/ConsultationController.php:129
* @route '/consultations/{consultation}'
*/
const updateForm = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::update
* @see app/Http/Controllers/Clinical/ConsultationController.php:129
* @route '/consultations/{consultation}'
*/
updateForm.patch = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Clinical\ConsultationController::destroy
* @see app/Http/Controllers/Clinical/ConsultationController.php:157
* @route '/consultations/{consultation}'
*/
export const destroy = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/consultations/{consultation}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::destroy
* @see app/Http/Controllers/Clinical/ConsultationController.php:157
* @route '/consultations/{consultation}'
*/
destroy.url = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { consultation: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { consultation: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            consultation: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        consultation: typeof args.consultation === 'object'
        ? args.consultation.id
        : args.consultation,
    }

    return destroy.definition.url
            .replace('{consultation}', parsedArgs.consultation.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::destroy
* @see app/Http/Controllers/Clinical/ConsultationController.php:157
* @route '/consultations/{consultation}'
*/
destroy.delete = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::destroy
* @see app/Http/Controllers/Clinical/ConsultationController.php:157
* @route '/consultations/{consultation}'
*/
const destroyForm = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::destroy
* @see app/Http/Controllers/Clinical/ConsultationController.php:157
* @route '/consultations/{consultation}'
*/
destroyForm.delete = (args: { consultation: number | { id: number } } | [consultation: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const ConsultationController = { index, store, transitionAppointment, update, destroy }

export default ConsultationController