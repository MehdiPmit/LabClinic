import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Setting\StorageSettingController::edit
* @see app/Http/Controllers/Setting/StorageSettingController.php:29
* @route '/admin/settings/storage'
*/
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/settings/storage',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::edit
* @see app/Http/Controllers/Setting/StorageSettingController.php:29
* @route '/admin/settings/storage'
*/
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::edit
* @see app/Http/Controllers/Setting/StorageSettingController.php:29
* @route '/admin/settings/storage'
*/
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::edit
* @see app/Http/Controllers/Setting/StorageSettingController.php:29
* @route '/admin/settings/storage'
*/
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::edit
* @see app/Http/Controllers/Setting/StorageSettingController.php:29
* @route '/admin/settings/storage'
*/
const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::edit
* @see app/Http/Controllers/Setting/StorageSettingController.php:29
* @route '/admin/settings/storage'
*/
editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::edit
* @see app/Http/Controllers/Setting/StorageSettingController.php:29
* @route '/admin/settings/storage'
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
* @see \App\Http\Controllers\Setting\StorageSettingController::update
* @see app/Http/Controllers/Setting/StorageSettingController.php:40
* @route '/admin/settings/storage'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/admin/settings/storage',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::update
* @see app/Http/Controllers/Setting/StorageSettingController.php:40
* @route '/admin/settings/storage'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::update
* @see app/Http/Controllers/Setting/StorageSettingController.php:40
* @route '/admin/settings/storage'
*/
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::update
* @see app/Http/Controllers/Setting/StorageSettingController.php:40
* @route '/admin/settings/storage'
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
* @see \App\Http\Controllers\Setting\StorageSettingController::update
* @see app/Http/Controllers/Setting/StorageSettingController.php:40
* @route '/admin/settings/storage'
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

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::test
* @see app/Http/Controllers/Setting/StorageSettingController.php:71
* @route '/admin/settings/storage/test'
*/
export const test = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(options),
    method: 'post',
})

test.definition = {
    methods: ["post"],
    url: '/admin/settings/storage/test',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::test
* @see app/Http/Controllers/Setting/StorageSettingController.php:71
* @route '/admin/settings/storage/test'
*/
test.url = (options?: RouteQueryOptions) => {
    return test.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::test
* @see app/Http/Controllers/Setting/StorageSettingController.php:71
* @route '/admin/settings/storage/test'
*/
test.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::test
* @see app/Http/Controllers/Setting/StorageSettingController.php:71
* @route '/admin/settings/storage/test'
*/
const testForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: test.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setting\StorageSettingController::test
* @see app/Http/Controllers/Setting/StorageSettingController.php:71
* @route '/admin/settings/storage/test'
*/
testForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: test.url(options),
    method: 'post',
})

test.form = testForm

const storage = {
    edit: Object.assign(edit, edit),
    update: Object.assign(update, update),
    test: Object.assign(test, test),
}

export default storage