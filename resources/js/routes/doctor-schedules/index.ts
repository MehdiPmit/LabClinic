import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::store
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:21
* @route '/doctor-schedules'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/doctor-schedules',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::store
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:21
* @route '/doctor-schedules'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::store
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:21
* @route '/doctor-schedules'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::store
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:21
* @route '/doctor-schedules'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::store
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:21
* @route '/doctor-schedules'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::update
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:35
* @route '/doctor-schedules/{doctorSchedule}'
*/
export const update = (args: { doctorSchedule: number | { id: number } } | [doctorSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/doctor-schedules/{doctorSchedule}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::update
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:35
* @route '/doctor-schedules/{doctorSchedule}'
*/
update.url = (args: { doctorSchedule: number | { id: number } } | [doctorSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { doctorSchedule: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { doctorSchedule: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            doctorSchedule: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        doctorSchedule: typeof args.doctorSchedule === 'object'
        ? args.doctorSchedule.id
        : args.doctorSchedule,
    }

    return update.definition.url
            .replace('{doctorSchedule}', parsedArgs.doctorSchedule.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::update
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:35
* @route '/doctor-schedules/{doctorSchedule}'
*/
update.patch = (args: { doctorSchedule: number | { id: number } } | [doctorSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::update
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:35
* @route '/doctor-schedules/{doctorSchedule}'
*/
const updateForm = (args: { doctorSchedule: number | { id: number } } | [doctorSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::update
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:35
* @route '/doctor-schedules/{doctorSchedule}'
*/
updateForm.patch = (args: { doctorSchedule: number | { id: number } } | [doctorSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::destroy
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:49
* @route '/doctor-schedules/{doctorSchedule}'
*/
export const destroy = (args: { doctorSchedule: number | { id: number } } | [doctorSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/doctor-schedules/{doctorSchedule}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::destroy
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:49
* @route '/doctor-schedules/{doctorSchedule}'
*/
destroy.url = (args: { doctorSchedule: number | { id: number } } | [doctorSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { doctorSchedule: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { doctorSchedule: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            doctorSchedule: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        doctorSchedule: typeof args.doctorSchedule === 'object'
        ? args.doctorSchedule.id
        : args.doctorSchedule,
    }

    return destroy.definition.url
            .replace('{doctorSchedule}', parsedArgs.doctorSchedule.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::destroy
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:49
* @route '/doctor-schedules/{doctorSchedule}'
*/
destroy.delete = (args: { doctorSchedule: number | { id: number } } | [doctorSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::destroy
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:49
* @route '/doctor-schedules/{doctorSchedule}'
*/
const destroyForm = (args: { doctorSchedule: number | { id: number } } | [doctorSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorScheduleController::destroy
* @see app/Http/Controllers/Doctor/DoctorScheduleController.php:49
* @route '/doctor-schedules/{doctorSchedule}'
*/
destroyForm.delete = (args: { doctorSchedule: number | { id: number } } | [doctorSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const doctorSchedules = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default doctorSchedules