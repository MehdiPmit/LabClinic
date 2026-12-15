import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Clinic\ClinicSettingController::edit
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:22
* @route '/admin/settings/clinic'
*/
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/settings/clinic',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Clinic\ClinicSettingController::edit
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:22
* @route '/admin/settings/clinic'
*/
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinic\ClinicSettingController::edit
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:22
* @route '/admin/settings/clinic'
*/
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinic\ClinicSettingController::edit
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:22
* @route '/admin/settings/clinic'
*/
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Clinic\ClinicSettingController::edit
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:22
* @route '/admin/settings/clinic'
*/
const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinic\ClinicSettingController::edit
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:22
* @route '/admin/settings/clinic'
*/
editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinic\ClinicSettingController::edit
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:22
* @route '/admin/settings/clinic'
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
* @see \App\Http\Controllers\Clinic\ClinicSettingController::update
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:31
* @route '/admin/settings/clinic'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/admin/settings/clinic',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Clinic\ClinicSettingController::update
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:31
* @route '/admin/settings/clinic'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinic\ClinicSettingController::update
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:31
* @route '/admin/settings/clinic'
*/
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Clinic\ClinicSettingController::update
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:31
* @route '/admin/settings/clinic'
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
* @see \App\Http\Controllers\Clinic\ClinicSettingController::update
* @see app/Http/Controllers/Clinic/ClinicSettingController.php:31
* @route '/admin/settings/clinic'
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

const clinic = {
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
}

export default clinic