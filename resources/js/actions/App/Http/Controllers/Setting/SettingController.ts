import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/general'
*/
const edit44865ed91750c2ecf2425d92e3890a74 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit44865ed91750c2ecf2425d92e3890a74.url(options),
    method: 'get',
})

edit44865ed91750c2ecf2425d92e3890a74.definition = {
    methods: ["get","head"],
    url: '/admin/settings/general',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/general'
*/
edit44865ed91750c2ecf2425d92e3890a74.url = (options?: RouteQueryOptions) => {
    return edit44865ed91750c2ecf2425d92e3890a74.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/general'
*/
edit44865ed91750c2ecf2425d92e3890a74.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit44865ed91750c2ecf2425d92e3890a74.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/general'
*/
edit44865ed91750c2ecf2425d92e3890a74.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit44865ed91750c2ecf2425d92e3890a74.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/general'
*/
const edit44865ed91750c2ecf2425d92e3890a74Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit44865ed91750c2ecf2425d92e3890a74.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/general'
*/
edit44865ed91750c2ecf2425d92e3890a74Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit44865ed91750c2ecf2425d92e3890a74.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/general'
*/
edit44865ed91750c2ecf2425d92e3890a74Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit44865ed91750c2ecf2425d92e3890a74.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

edit44865ed91750c2ecf2425d92e3890a74.form = edit44865ed91750c2ecf2425d92e3890a74Form
/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/mail'
*/
const editcebce931937b40e1d428893084461074 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: editcebce931937b40e1d428893084461074.url(options),
    method: 'get',
})

editcebce931937b40e1d428893084461074.definition = {
    methods: ["get","head"],
    url: '/admin/settings/mail',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/mail'
*/
editcebce931937b40e1d428893084461074.url = (options?: RouteQueryOptions) => {
    return editcebce931937b40e1d428893084461074.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/mail'
*/
editcebce931937b40e1d428893084461074.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: editcebce931937b40e1d428893084461074.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/mail'
*/
editcebce931937b40e1d428893084461074.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: editcebce931937b40e1d428893084461074.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/mail'
*/
const editcebce931937b40e1d428893084461074Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: editcebce931937b40e1d428893084461074.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/mail'
*/
editcebce931937b40e1d428893084461074Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: editcebce931937b40e1d428893084461074.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/mail'
*/
editcebce931937b40e1d428893084461074Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: editcebce931937b40e1d428893084461074.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

editcebce931937b40e1d428893084461074.form = editcebce931937b40e1d428893084461074Form
/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/notifications'
*/
const edit7417b10b4a77e24ad1c0174a432db1b5 = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit7417b10b4a77e24ad1c0174a432db1b5.url(options),
    method: 'get',
})

edit7417b10b4a77e24ad1c0174a432db1b5.definition = {
    methods: ["get","head"],
    url: '/admin/settings/notifications',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/notifications'
*/
edit7417b10b4a77e24ad1c0174a432db1b5.url = (options?: RouteQueryOptions) => {
    return edit7417b10b4a77e24ad1c0174a432db1b5.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/notifications'
*/
edit7417b10b4a77e24ad1c0174a432db1b5.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit7417b10b4a77e24ad1c0174a432db1b5.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/notifications'
*/
edit7417b10b4a77e24ad1c0174a432db1b5.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit7417b10b4a77e24ad1c0174a432db1b5.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/notifications'
*/
const edit7417b10b4a77e24ad1c0174a432db1b5Form = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit7417b10b4a77e24ad1c0174a432db1b5.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/notifications'
*/
edit7417b10b4a77e24ad1c0174a432db1b5Form.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit7417b10b4a77e24ad1c0174a432db1b5.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/notifications'
*/
edit7417b10b4a77e24ad1c0174a432db1b5Form.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit7417b10b4a77e24ad1c0174a432db1b5.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

edit7417b10b4a77e24ad1c0174a432db1b5.form = edit7417b10b4a77e24ad1c0174a432db1b5Form
/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
const editb0a4943f26fa67056f69ffb246b6339d = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: editb0a4943f26fa67056f69ffb246b6339d.url(options),
    method: 'get',
})

editb0a4943f26fa67056f69ffb246b6339d.definition = {
    methods: ["get","head"],
    url: '/admin/settings/audit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
editb0a4943f26fa67056f69ffb246b6339d.url = (options?: RouteQueryOptions) => {
    return editb0a4943f26fa67056f69ffb246b6339d.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
editb0a4943f26fa67056f69ffb246b6339d.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: editb0a4943f26fa67056f69ffb246b6339d.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
editb0a4943f26fa67056f69ffb246b6339d.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: editb0a4943f26fa67056f69ffb246b6339d.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
const editb0a4943f26fa67056f69ffb246b6339dForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: editb0a4943f26fa67056f69ffb246b6339d.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
editb0a4943f26fa67056f69ffb246b6339dForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: editb0a4943f26fa67056f69ffb246b6339d.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::edit
* @see app/Http/Controllers/Setting/SettingController.php:23
* @route '/admin/settings/audit'
*/
editb0a4943f26fa67056f69ffb246b6339dForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: editb0a4943f26fa67056f69ffb246b6339d.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

editb0a4943f26fa67056f69ffb246b6339d.form = editb0a4943f26fa67056f69ffb246b6339dForm

/**
* Multiple routes resolve to \App\Http\Controllers\Setting\SettingController::edit, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `edit['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const edit = {
    '/admin/settings/general': edit44865ed91750c2ecf2425d92e3890a74,
    '/admin/settings/mail': editcebce931937b40e1d428893084461074,
    '/admin/settings/notifications': edit7417b10b4a77e24ad1c0174a432db1b5,
    '/admin/settings/audit': editb0a4943f26fa67056f69ffb246b6339d,
}

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/general'
*/
const update44865ed91750c2ecf2425d92e3890a74 = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update44865ed91750c2ecf2425d92e3890a74.url(options),
    method: 'patch',
})

update44865ed91750c2ecf2425d92e3890a74.definition = {
    methods: ["patch"],
    url: '/admin/settings/general',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/general'
*/
update44865ed91750c2ecf2425d92e3890a74.url = (options?: RouteQueryOptions) => {
    return update44865ed91750c2ecf2425d92e3890a74.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/general'
*/
update44865ed91750c2ecf2425d92e3890a74.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update44865ed91750c2ecf2425d92e3890a74.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/general'
*/
const update44865ed91750c2ecf2425d92e3890a74Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update44865ed91750c2ecf2425d92e3890a74.url({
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
* @route '/admin/settings/general'
*/
update44865ed91750c2ecf2425d92e3890a74Form.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update44865ed91750c2ecf2425d92e3890a74.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update44865ed91750c2ecf2425d92e3890a74.form = update44865ed91750c2ecf2425d92e3890a74Form
/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/mail'
*/
const updatecebce931937b40e1d428893084461074 = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updatecebce931937b40e1d428893084461074.url(options),
    method: 'patch',
})

updatecebce931937b40e1d428893084461074.definition = {
    methods: ["patch"],
    url: '/admin/settings/mail',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/mail'
*/
updatecebce931937b40e1d428893084461074.url = (options?: RouteQueryOptions) => {
    return updatecebce931937b40e1d428893084461074.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/mail'
*/
updatecebce931937b40e1d428893084461074.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updatecebce931937b40e1d428893084461074.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/mail'
*/
const updatecebce931937b40e1d428893084461074Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updatecebce931937b40e1d428893084461074.url({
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
* @route '/admin/settings/mail'
*/
updatecebce931937b40e1d428893084461074Form.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updatecebce931937b40e1d428893084461074.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

updatecebce931937b40e1d428893084461074.form = updatecebce931937b40e1d428893084461074Form
/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/notifications'
*/
const update7417b10b4a77e24ad1c0174a432db1b5 = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update7417b10b4a77e24ad1c0174a432db1b5.url(options),
    method: 'patch',
})

update7417b10b4a77e24ad1c0174a432db1b5.definition = {
    methods: ["patch"],
    url: '/admin/settings/notifications',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/notifications'
*/
update7417b10b4a77e24ad1c0174a432db1b5.url = (options?: RouteQueryOptions) => {
    return update7417b10b4a77e24ad1c0174a432db1b5.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/notifications'
*/
update7417b10b4a77e24ad1c0174a432db1b5.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update7417b10b4a77e24ad1c0174a432db1b5.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/notifications'
*/
const update7417b10b4a77e24ad1c0174a432db1b5Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update7417b10b4a77e24ad1c0174a432db1b5.url({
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
* @route '/admin/settings/notifications'
*/
update7417b10b4a77e24ad1c0174a432db1b5Form.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update7417b10b4a77e24ad1c0174a432db1b5.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update7417b10b4a77e24ad1c0174a432db1b5.form = update7417b10b4a77e24ad1c0174a432db1b5Form
/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/audit'
*/
const updateb0a4943f26fa67056f69ffb246b6339d = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateb0a4943f26fa67056f69ffb246b6339d.url(options),
    method: 'patch',
})

updateb0a4943f26fa67056f69ffb246b6339d.definition = {
    methods: ["patch"],
    url: '/admin/settings/audit',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/audit'
*/
updateb0a4943f26fa67056f69ffb246b6339d.url = (options?: RouteQueryOptions) => {
    return updateb0a4943f26fa67056f69ffb246b6339d.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/audit'
*/
updateb0a4943f26fa67056f69ffb246b6339d.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateb0a4943f26fa67056f69ffb246b6339d.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/audit'
*/
const updateb0a4943f26fa67056f69ffb246b6339dForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateb0a4943f26fa67056f69ffb246b6339d.url({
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
updateb0a4943f26fa67056f69ffb246b6339dForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateb0a4943f26fa67056f69ffb246b6339d.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

updateb0a4943f26fa67056f69ffb246b6339d.form = updateb0a4943f26fa67056f69ffb246b6339dForm
/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/backup'
*/
const updatec01a0147560e63197b0a87f1af0e8216 = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updatec01a0147560e63197b0a87f1af0e8216.url(options),
    method: 'patch',
})

updatec01a0147560e63197b0a87f1af0e8216.definition = {
    methods: ["patch"],
    url: '/admin/settings/backup',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/backup'
*/
updatec01a0147560e63197b0a87f1af0e8216.url = (options?: RouteQueryOptions) => {
    return updatec01a0147560e63197b0a87f1af0e8216.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/backup'
*/
updatec01a0147560e63197b0a87f1af0e8216.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updatec01a0147560e63197b0a87f1af0e8216.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/backup'
*/
const updatec01a0147560e63197b0a87f1af0e8216Form = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updatec01a0147560e63197b0a87f1af0e8216.url({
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
* @route '/admin/settings/backup'
*/
updatec01a0147560e63197b0a87f1af0e8216Form.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updatec01a0147560e63197b0a87f1af0e8216.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

updatec01a0147560e63197b0a87f1af0e8216.form = updatec01a0147560e63197b0a87f1af0e8216Form

/**
* Multiple routes resolve to \App\Http\Controllers\Setting\SettingController::update, so this export is a
* dictionary keyed by URI rather than a callable. Call a specific route with `update['<uri>'](...)`,
* or import the route by name from your generated `routes/` directory.
*/
export const update = {
    '/admin/settings/general': update44865ed91750c2ecf2425d92e3890a74,
    '/admin/settings/mail': updatecebce931937b40e1d428893084461074,
    '/admin/settings/notifications': update7417b10b4a77e24ad1c0174a432db1b5,
    '/admin/settings/audit': updateb0a4943f26fa67056f69ffb246b6339d,
    '/admin/settings/backup': updatec01a0147560e63197b0a87f1af0e8216,
}

const SettingController = { edit, update }

export default SettingController