import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Reminder\ReminderController::index
* @see app/Http/Controllers/Reminder/ReminderController.php:41
* @route '/reminders'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/reminders',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Reminder\ReminderController::index
* @see app/Http/Controllers/Reminder/ReminderController.php:41
* @route '/reminders'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Reminder\ReminderController::index
* @see app/Http/Controllers/Reminder/ReminderController.php:41
* @route '/reminders'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::index
* @see app/Http/Controllers/Reminder/ReminderController.php:41
* @route '/reminders'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::index
* @see app/Http/Controllers/Reminder/ReminderController.php:41
* @route '/reminders'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::index
* @see app/Http/Controllers/Reminder/ReminderController.php:41
* @route '/reminders'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::index
* @see app/Http/Controllers/Reminder/ReminderController.php:41
* @route '/reminders'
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
* @see \App\Http\Controllers\Reminder\ReminderController::store
* @see app/Http/Controllers/Reminder/ReminderController.php:72
* @route '/reminders'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/reminders',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Reminder\ReminderController::store
* @see app/Http/Controllers/Reminder/ReminderController.php:72
* @route '/reminders'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Reminder\ReminderController::store
* @see app/Http/Controllers/Reminder/ReminderController.php:72
* @route '/reminders'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::store
* @see app/Http/Controllers/Reminder/ReminderController.php:72
* @route '/reminders'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::store
* @see app/Http/Controllers/Reminder/ReminderController.php:72
* @route '/reminders'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Reminder\ReminderController::generate
* @see app/Http/Controllers/Reminder/ReminderController.php:114
* @route '/reminders/generate'
*/
export const generate = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generate.url(options),
    method: 'post',
})

generate.definition = {
    methods: ["post"],
    url: '/reminders/generate',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Reminder\ReminderController::generate
* @see app/Http/Controllers/Reminder/ReminderController.php:114
* @route '/reminders/generate'
*/
generate.url = (options?: RouteQueryOptions) => {
    return generate.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Reminder\ReminderController::generate
* @see app/Http/Controllers/Reminder/ReminderController.php:114
* @route '/reminders/generate'
*/
generate.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generate.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::generate
* @see app/Http/Controllers/Reminder/ReminderController.php:114
* @route '/reminders/generate'
*/
const generateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: generate.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::generate
* @see app/Http/Controllers/Reminder/ReminderController.php:114
* @route '/reminders/generate'
*/
generateForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: generate.url(options),
    method: 'post',
})

generate.form = generateForm

/**
* @see \App\Http\Controllers\Reminder\ReminderController::dispatchDue
* @see app/Http/Controllers/Reminder/ReminderController.php:130
* @route '/reminders/dispatch-due'
*/
export const dispatchDue = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: dispatchDue.url(options),
    method: 'post',
})

dispatchDue.definition = {
    methods: ["post"],
    url: '/reminders/dispatch-due',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Reminder\ReminderController::dispatchDue
* @see app/Http/Controllers/Reminder/ReminderController.php:130
* @route '/reminders/dispatch-due'
*/
dispatchDue.url = (options?: RouteQueryOptions) => {
    return dispatchDue.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Reminder\ReminderController::dispatchDue
* @see app/Http/Controllers/Reminder/ReminderController.php:130
* @route '/reminders/dispatch-due'
*/
dispatchDue.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: dispatchDue.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::dispatchDue
* @see app/Http/Controllers/Reminder/ReminderController.php:130
* @route '/reminders/dispatch-due'
*/
const dispatchDueForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: dispatchDue.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::dispatchDue
* @see app/Http/Controllers/Reminder/ReminderController.php:130
* @route '/reminders/dispatch-due'
*/
dispatchDueForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: dispatchDue.url(options),
    method: 'post',
})

dispatchDue.form = dispatchDueForm

/**
* @see \App\Http\Controllers\Reminder\ReminderController::dispatch
* @see app/Http/Controllers/Reminder/ReminderController.php:144
* @route '/reminders/{reminder}/dispatch'
*/
export const dispatch = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: dispatch.url(args, options),
    method: 'post',
})

dispatch.definition = {
    methods: ["post"],
    url: '/reminders/{reminder}/dispatch',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Reminder\ReminderController::dispatch
* @see app/Http/Controllers/Reminder/ReminderController.php:144
* @route '/reminders/{reminder}/dispatch'
*/
dispatch.url = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { reminder: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { reminder: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            reminder: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        reminder: typeof args.reminder === 'object'
        ? args.reminder.id
        : args.reminder,
    }

    return dispatch.definition.url
            .replace('{reminder}', parsedArgs.reminder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Reminder\ReminderController::dispatch
* @see app/Http/Controllers/Reminder/ReminderController.php:144
* @route '/reminders/{reminder}/dispatch'
*/
dispatch.post = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: dispatch.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::dispatch
* @see app/Http/Controllers/Reminder/ReminderController.php:144
* @route '/reminders/{reminder}/dispatch'
*/
const dispatchForm = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: dispatch.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::dispatch
* @see app/Http/Controllers/Reminder/ReminderController.php:144
* @route '/reminders/{reminder}/dispatch'
*/
dispatchForm.post = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: dispatch.url(args, options),
    method: 'post',
})

dispatch.form = dispatchForm

/**
* @see \App\Http\Controllers\Reminder\ReminderController::update
* @see app/Http/Controllers/Reminder/ReminderController.php:86
* @route '/reminders/{reminder}'
*/
export const update = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/reminders/{reminder}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Reminder\ReminderController::update
* @see app/Http/Controllers/Reminder/ReminderController.php:86
* @route '/reminders/{reminder}'
*/
update.url = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { reminder: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { reminder: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            reminder: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        reminder: typeof args.reminder === 'object'
        ? args.reminder.id
        : args.reminder,
    }

    return update.definition.url
            .replace('{reminder}', parsedArgs.reminder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Reminder\ReminderController::update
* @see app/Http/Controllers/Reminder/ReminderController.php:86
* @route '/reminders/{reminder}'
*/
update.patch = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::update
* @see app/Http/Controllers/Reminder/ReminderController.php:86
* @route '/reminders/{reminder}'
*/
const updateForm = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::update
* @see app/Http/Controllers/Reminder/ReminderController.php:86
* @route '/reminders/{reminder}'
*/
updateForm.patch = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Reminder\ReminderController::destroy
* @see app/Http/Controllers/Reminder/ReminderController.php:100
* @route '/reminders/{reminder}'
*/
export const destroy = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/reminders/{reminder}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Reminder\ReminderController::destroy
* @see app/Http/Controllers/Reminder/ReminderController.php:100
* @route '/reminders/{reminder}'
*/
destroy.url = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { reminder: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { reminder: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            reminder: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        reminder: typeof args.reminder === 'object'
        ? args.reminder.id
        : args.reminder,
    }

    return destroy.definition.url
            .replace('{reminder}', parsedArgs.reminder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Reminder\ReminderController::destroy
* @see app/Http/Controllers/Reminder/ReminderController.php:100
* @route '/reminders/{reminder}'
*/
destroy.delete = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::destroy
* @see app/Http/Controllers/Reminder/ReminderController.php:100
* @route '/reminders/{reminder}'
*/
const destroyForm = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Reminder\ReminderController::destroy
* @see app/Http/Controllers/Reminder/ReminderController.php:100
* @route '/reminders/{reminder}'
*/
destroyForm.delete = (args: { reminder: number | { id: number } } | [reminder: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const reminders = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    generate: Object.assign(generate, generate),
    dispatchDue: Object.assign(dispatchDue, dispatchDue),
    dispatch: Object.assign(dispatch, dispatch),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default reminders