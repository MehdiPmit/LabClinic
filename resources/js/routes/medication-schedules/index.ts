import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::index
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:27
* @route '/medication-schedules'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/medication-schedules',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::index
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:27
* @route '/medication-schedules'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::index
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:27
* @route '/medication-schedules'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::index
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:27
* @route '/medication-schedules'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::index
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:27
* @route '/medication-schedules'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::index
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:27
* @route '/medication-schedules'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::index
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:27
* @route '/medication-schedules'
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
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::store
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:51
* @route '/medication-schedules'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/medication-schedules',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::store
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:51
* @route '/medication-schedules'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::store
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:51
* @route '/medication-schedules'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::store
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:51
* @route '/medication-schedules'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::store
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:51
* @route '/medication-schedules'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::update
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:65
* @route '/medication-schedules/{medicationSchedule}'
*/
export const update = (args: { medicationSchedule: number | { id: number } } | [medicationSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/medication-schedules/{medicationSchedule}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::update
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:65
* @route '/medication-schedules/{medicationSchedule}'
*/
update.url = (args: { medicationSchedule: number | { id: number } } | [medicationSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { medicationSchedule: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { medicationSchedule: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            medicationSchedule: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        medicationSchedule: typeof args.medicationSchedule === 'object'
        ? args.medicationSchedule.id
        : args.medicationSchedule,
    }

    return update.definition.url
            .replace('{medicationSchedule}', parsedArgs.medicationSchedule.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::update
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:65
* @route '/medication-schedules/{medicationSchedule}'
*/
update.patch = (args: { medicationSchedule: number | { id: number } } | [medicationSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::update
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:65
* @route '/medication-schedules/{medicationSchedule}'
*/
const updateForm = (args: { medicationSchedule: number | { id: number } } | [medicationSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::update
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:65
* @route '/medication-schedules/{medicationSchedule}'
*/
updateForm.patch = (args: { medicationSchedule: number | { id: number } } | [medicationSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::destroy
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:79
* @route '/medication-schedules/{medicationSchedule}'
*/
export const destroy = (args: { medicationSchedule: number | { id: number } } | [medicationSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/medication-schedules/{medicationSchedule}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::destroy
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:79
* @route '/medication-schedules/{medicationSchedule}'
*/
destroy.url = (args: { medicationSchedule: number | { id: number } } | [medicationSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { medicationSchedule: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { medicationSchedule: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            medicationSchedule: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        medicationSchedule: typeof args.medicationSchedule === 'object'
        ? args.medicationSchedule.id
        : args.medicationSchedule,
    }

    return destroy.definition.url
            .replace('{medicationSchedule}', parsedArgs.medicationSchedule.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::destroy
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:79
* @route '/medication-schedules/{medicationSchedule}'
*/
destroy.delete = (args: { medicationSchedule: number | { id: number } } | [medicationSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::destroy
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:79
* @route '/medication-schedules/{medicationSchedule}'
*/
const destroyForm = (args: { medicationSchedule: number | { id: number } } | [medicationSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\MedicationScheduleController::destroy
* @see app/Http/Controllers/Clinical/MedicationScheduleController.php:79
* @route '/medication-schedules/{medicationSchedule}'
*/
destroyForm.delete = (args: { medicationSchedule: number | { id: number } } | [medicationSchedule: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const medicationSchedules = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default medicationSchedules