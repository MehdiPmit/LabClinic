import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Appointment\AppointmentController::index
* @see app/Http/Controllers/Appointment/AppointmentController.php:41
* @route '/appointments'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/appointments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::index
* @see app/Http/Controllers/Appointment/AppointmentController.php:41
* @route '/appointments'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::index
* @see app/Http/Controllers/Appointment/AppointmentController.php:41
* @route '/appointments'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::index
* @see app/Http/Controllers/Appointment/AppointmentController.php:41
* @route '/appointments'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::index
* @see app/Http/Controllers/Appointment/AppointmentController.php:41
* @route '/appointments'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::index
* @see app/Http/Controllers/Appointment/AppointmentController.php:41
* @route '/appointments'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::index
* @see app/Http/Controllers/Appointment/AppointmentController.php:41
* @route '/appointments'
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
* @see \App\Http\Controllers\Appointment\AppointmentController::store
* @see app/Http/Controllers/Appointment/AppointmentController.php:111
* @route '/appointments'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/appointments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::store
* @see app/Http/Controllers/Appointment/AppointmentController.php:111
* @route '/appointments'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::store
* @see app/Http/Controllers/Appointment/AppointmentController.php:111
* @route '/appointments'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::store
* @see app/Http/Controllers/Appointment/AppointmentController.php:111
* @route '/appointments'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::store
* @see app/Http/Controllers/Appointment/AppointmentController.php:111
* @route '/appointments'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::desk
* @see app/Http/Controllers/Appointment/AppointmentController.php:90
* @route '/appointments/desk'
*/
export const desk = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: desk.url(options),
    method: 'post',
})

desk.definition = {
    methods: ["post"],
    url: '/appointments/desk',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::desk
* @see app/Http/Controllers/Appointment/AppointmentController.php:90
* @route '/appointments/desk'
*/
desk.url = (options?: RouteQueryOptions) => {
    return desk.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::desk
* @see app/Http/Controllers/Appointment/AppointmentController.php:90
* @route '/appointments/desk'
*/
desk.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: desk.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::desk
* @see app/Http/Controllers/Appointment/AppointmentController.php:90
* @route '/appointments/desk'
*/
const deskForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: desk.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::desk
* @see app/Http/Controllers/Appointment/AppointmentController.php:90
* @route '/appointments/desk'
*/
deskForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: desk.url(options),
    method: 'post',
})

desk.form = deskForm

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::update
* @see app/Http/Controllers/Appointment/AppointmentController.php:125
* @route '/appointments/{appointment}'
*/
export const update = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/appointments/{appointment}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::update
* @see app/Http/Controllers/Appointment/AppointmentController.php:125
* @route '/appointments/{appointment}'
*/
update.url = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::update
* @see app/Http/Controllers/Appointment/AppointmentController.php:125
* @route '/appointments/{appointment}'
*/
update.patch = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::update
* @see app/Http/Controllers/Appointment/AppointmentController.php:125
* @route '/appointments/{appointment}'
*/
const updateForm = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::update
* @see app/Http/Controllers/Appointment/AppointmentController.php:125
* @route '/appointments/{appointment}'
*/
updateForm.patch = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Appointment\AppointmentController::transition
* @see app/Http/Controllers/Appointment/AppointmentController.php:139
* @route '/appointments/{appointment}/transition'
*/
export const transition = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transition.url(args, options),
    method: 'post',
})

transition.definition = {
    methods: ["post"],
    url: '/appointments/{appointment}/transition',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::transition
* @see app/Http/Controllers/Appointment/AppointmentController.php:139
* @route '/appointments/{appointment}/transition'
*/
transition.url = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return transition.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::transition
* @see app/Http/Controllers/Appointment/AppointmentController.php:139
* @route '/appointments/{appointment}/transition'
*/
transition.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transition.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::transition
* @see app/Http/Controllers/Appointment/AppointmentController.php:139
* @route '/appointments/{appointment}/transition'
*/
const transitionForm = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: transition.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::transition
* @see app/Http/Controllers/Appointment/AppointmentController.php:139
* @route '/appointments/{appointment}/transition'
*/
transitionForm.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: transition.url(args, options),
    method: 'post',
})

transition.form = transitionForm

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::triage
* @see app/Http/Controllers/Appointment/AppointmentController.php:153
* @route '/appointments/{appointment}/triage'
*/
export const triage = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: triage.url(args, options),
    method: 'post',
})

triage.definition = {
    methods: ["post"],
    url: '/appointments/{appointment}/triage',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::triage
* @see app/Http/Controllers/Appointment/AppointmentController.php:153
* @route '/appointments/{appointment}/triage'
*/
triage.url = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return triage.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::triage
* @see app/Http/Controllers/Appointment/AppointmentController.php:153
* @route '/appointments/{appointment}/triage'
*/
triage.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: triage.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::triage
* @see app/Http/Controllers/Appointment/AppointmentController.php:153
* @route '/appointments/{appointment}/triage'
*/
const triageForm = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: triage.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::triage
* @see app/Http/Controllers/Appointment/AppointmentController.php:153
* @route '/appointments/{appointment}/triage'
*/
triageForm.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: triage.url(args, options),
    method: 'post',
})

triage.form = triageForm

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::destroy
* @see app/Http/Controllers/Appointment/AppointmentController.php:170
* @route '/appointments/{appointment}'
*/
export const destroy = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/appointments/{appointment}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::destroy
* @see app/Http/Controllers/Appointment/AppointmentController.php:170
* @route '/appointments/{appointment}'
*/
destroy.url = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::destroy
* @see app/Http/Controllers/Appointment/AppointmentController.php:170
* @route '/appointments/{appointment}'
*/
destroy.delete = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::destroy
* @see app/Http/Controllers/Appointment/AppointmentController.php:170
* @route '/appointments/{appointment}'
*/
const destroyForm = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Appointment\AppointmentController::destroy
* @see app/Http/Controllers/Appointment/AppointmentController.php:170
* @route '/appointments/{appointment}'
*/
destroyForm.delete = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const appointments = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    desk: Object.assign(desk, desk),
    update: Object.assign(update, update),
    transition: Object.assign(transition, transition),
    triage: Object.assign(triage, triage),
    destroy: Object.assign(destroy, destroy),
}

export default appointments