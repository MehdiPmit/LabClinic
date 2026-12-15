import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::edit
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:24
* @route '/settings/notifications'
*/
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/settings/notifications',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::edit
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:24
* @route '/settings/notifications'
*/
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::edit
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:24
* @route '/settings/notifications'
*/
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::edit
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:24
* @route '/settings/notifications'
*/
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::edit
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:24
* @route '/settings/notifications'
*/
const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::edit
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:24
* @route '/settings/notifications'
*/
editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::edit
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:24
* @route '/settings/notifications'
*/
editForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

edit.form = editForm

/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::update
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:41
* @route '/settings/notifications'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/settings/notifications',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::update
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:41
* @route '/settings/notifications'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::update
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:41
* @route '/settings/notifications'
*/
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::update
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:41
* @route '/settings/notifications'
*/
const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setting\NotificationPreferenceController::update
* @see app/Http/Controllers/Setting/NotificationPreferenceController.php:41
* @route '/settings/notifications'
*/
updateForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

const notificationPreferences = {
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
}

export default notificationPreferences