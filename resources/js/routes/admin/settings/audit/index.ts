import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/settings/audit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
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
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/audit'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/admin/settings/audit',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/audit'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/audit'
*/
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/audit'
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
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/audit'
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

const audit = {
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
}

export default audit