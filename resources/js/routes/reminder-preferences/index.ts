import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::index
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:27
* @route '/reminder-preferences'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/reminder-preferences',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::index
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:27
* @route '/reminder-preferences'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::index
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:27
* @route '/reminder-preferences'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::index
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:27
* @route '/reminder-preferences'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::index
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:27
* @route '/reminder-preferences'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::index
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:27
* @route '/reminder-preferences'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::index
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:27
* @route '/reminder-preferences'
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
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::upsert
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:47
* @route '/reminder-preferences'
*/
export const upsert = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: upsert.url(options),
    method: 'post',
})

upsert.definition = {
    methods: ["post"],
    url: '/reminder-preferences',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::upsert
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:47
* @route '/reminder-preferences'
*/
upsert.url = (options?: RouteQueryOptions) => {
    return upsert.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::upsert
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:47
* @route '/reminder-preferences'
*/
upsert.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: upsert.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::upsert
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:47
* @route '/reminder-preferences'
*/
const upsertForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: upsert.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Patient\ReminderPreferenceController::upsert
* @see app/Http/Controllers/Patient/ReminderPreferenceController.php:47
* @route '/reminder-preferences'
*/
upsertForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: upsert.url(options),
    method: 'post',
})

upsert.form = upsertForm

const reminderPreferences = {
    index: Object.assign(index, index),
    upsert: Object.assign(upsert, upsert),
}

export default reminderPreferences