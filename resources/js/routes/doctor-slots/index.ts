import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::index
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:38
* @route '/doctor-slots'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/doctor-slots',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::index
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:38
* @route '/doctor-slots'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::index
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:38
* @route '/doctor-slots'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::index
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:38
* @route '/doctor-slots'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::index
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:38
* @route '/doctor-slots'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::index
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:38
* @route '/doctor-slots'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::index
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:38
* @route '/doctor-slots'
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
* @see \App\Http\Controllers\Doctor\DoctorSlotController::store
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:65
* @route '/doctor-slots'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/doctor-slots',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::store
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:65
* @route '/doctor-slots'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::store
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:65
* @route '/doctor-slots'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::store
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:65
* @route '/doctor-slots'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::store
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:65
* @route '/doctor-slots'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::generate
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:79
* @route '/doctor-slots/generate'
*/
export const generate = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generate.url(options),
    method: 'post',
})

generate.definition = {
    methods: ["post"],
    url: '/doctor-slots/generate',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::generate
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:79
* @route '/doctor-slots/generate'
*/
generate.url = (options?: RouteQueryOptions) => {
    return generate.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::generate
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:79
* @route '/doctor-slots/generate'
*/
generate.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generate.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::generate
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:79
* @route '/doctor-slots/generate'
*/
const generateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: generate.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::generate
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:79
* @route '/doctor-slots/generate'
*/
generateForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: generate.url(options),
    method: 'post',
})

generate.form = generateForm

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::update
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:93
* @route '/doctor-slots/{doctorSlot}'
*/
export const update = (args: { doctorSlot: number | { id: number } } | [doctorSlot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/doctor-slots/{doctorSlot}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::update
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:93
* @route '/doctor-slots/{doctorSlot}'
*/
update.url = (args: { doctorSlot: number | { id: number } } | [doctorSlot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { doctorSlot: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { doctorSlot: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            doctorSlot: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        doctorSlot: typeof args.doctorSlot === 'object'
        ? args.doctorSlot.id
        : args.doctorSlot,
    }

    return update.definition.url
            .replace('{doctorSlot}', parsedArgs.doctorSlot.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::update
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:93
* @route '/doctor-slots/{doctorSlot}'
*/
update.patch = (args: { doctorSlot: number | { id: number } } | [doctorSlot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::update
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:93
* @route '/doctor-slots/{doctorSlot}'
*/
const updateForm = (args: { doctorSlot: number | { id: number } } | [doctorSlot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::update
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:93
* @route '/doctor-slots/{doctorSlot}'
*/
updateForm.patch = (args: { doctorSlot: number | { id: number } } | [doctorSlot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Doctor\DoctorSlotController::destroy
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:107
* @route '/doctor-slots/{doctorSlot}'
*/
export const destroy = (args: { doctorSlot: number | { id: number } } | [doctorSlot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/doctor-slots/{doctorSlot}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::destroy
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:107
* @route '/doctor-slots/{doctorSlot}'
*/
destroy.url = (args: { doctorSlot: number | { id: number } } | [doctorSlot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { doctorSlot: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { doctorSlot: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            doctorSlot: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        doctorSlot: typeof args.doctorSlot === 'object'
        ? args.doctorSlot.id
        : args.doctorSlot,
    }

    return destroy.definition.url
            .replace('{doctorSlot}', parsedArgs.doctorSlot.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::destroy
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:107
* @route '/doctor-slots/{doctorSlot}'
*/
destroy.delete = (args: { doctorSlot: number | { id: number } } | [doctorSlot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::destroy
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:107
* @route '/doctor-slots/{doctorSlot}'
*/
const destroyForm = (args: { doctorSlot: number | { id: number } } | [doctorSlot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Doctor\DoctorSlotController::destroy
* @see app/Http/Controllers/Doctor/DoctorSlotController.php:107
* @route '/doctor-slots/{doctorSlot}'
*/
destroyForm.delete = (args: { doctorSlot: number | { id: number } } | [doctorSlot: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const doctorSlots = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    generate: Object.assign(generate, generate),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default doctorSlots