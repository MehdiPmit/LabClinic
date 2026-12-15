import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::store
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:21
* @route '/doctor-leaves'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/doctor-leaves',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::store
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:21
* @route '/doctor-leaves'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::store
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:21
* @route '/doctor-leaves'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::store
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:21
* @route '/doctor-leaves'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::store
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:21
* @route '/doctor-leaves'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::update
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:35
* @route '/doctor-leaves/{doctorLeave}'
*/
export const update = (args: { doctorLeave: number | { id: number } } | [doctorLeave: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/doctor-leaves/{doctorLeave}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::update
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:35
* @route '/doctor-leaves/{doctorLeave}'
*/
update.url = (args: { doctorLeave: number | { id: number } } | [doctorLeave: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { doctorLeave: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { doctorLeave: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            doctorLeave: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        doctorLeave: typeof args.doctorLeave === 'object'
        ? args.doctorLeave.id
        : args.doctorLeave,
    }

    return update.definition.url
            .replace('{doctorLeave}', parsedArgs.doctorLeave.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::update
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:35
* @route '/doctor-leaves/{doctorLeave}'
*/
update.patch = (args: { doctorLeave: number | { id: number } } | [doctorLeave: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::update
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:35
* @route '/doctor-leaves/{doctorLeave}'
*/
const updateForm = (args: { doctorLeave: number | { id: number } } | [doctorLeave: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::update
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:35
* @route '/doctor-leaves/{doctorLeave}'
*/
updateForm.patch = (args: { doctorLeave: number | { id: number } } | [doctorLeave: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::destroy
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:49
* @route '/doctor-leaves/{doctorLeave}'
*/
export const destroy = (args: { doctorLeave: number | { id: number } } | [doctorLeave: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/doctor-leaves/{doctorLeave}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::destroy
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:49
* @route '/doctor-leaves/{doctorLeave}'
*/
destroy.url = (args: { doctorLeave: number | { id: number } } | [doctorLeave: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { doctorLeave: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { doctorLeave: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            doctorLeave: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        doctorLeave: typeof args.doctorLeave === 'object'
        ? args.doctorLeave.id
        : args.doctorLeave,
    }

    return destroy.definition.url
            .replace('{doctorLeave}', parsedArgs.doctorLeave.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::destroy
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:49
* @route '/doctor-leaves/{doctorLeave}'
*/
destroy.delete = (args: { doctorLeave: number | { id: number } } | [doctorLeave: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::destroy
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:49
* @route '/doctor-leaves/{doctorLeave}'
*/
const destroyForm = (args: { doctorLeave: number | { id: number } } | [doctorLeave: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorLeaveController::destroy
* @see app/Http/Controllers/Doctor/DoctorLeaveController.php:49
* @route '/doctor-leaves/{doctorLeave}'
*/
destroyForm.delete = (args: { doctorLeave: number | { id: number } } | [doctorLeave: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const doctorLeaves = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default doctorLeaves