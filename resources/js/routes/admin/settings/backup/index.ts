import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Backup\BackupController::edit
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/admin/settings/backup',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Backup\BackupController::edit
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Backup\BackupController::edit
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::edit
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::edit
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::edit
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: edit.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::edit
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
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
* @see \App\Http\Controllers\Backup\BackupController::run
* @see app/Http/Controllers/Backup/BackupController.php:53
* @route '/admin/settings/backup/run'
*/
export const run = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: run.url(options),
    method: 'post',
})

run.definition = {
    methods: ["post"],
    url: '/admin/settings/backup/run',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Backup\BackupController::run
* @see app/Http/Controllers/Backup/BackupController.php:53
* @route '/admin/settings/backup/run'
*/
run.url = (options?: RouteQueryOptions) => {
    return run.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Backup\BackupController::run
* @see app/Http/Controllers/Backup/BackupController.php:53
* @route '/admin/settings/backup/run'
*/
run.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: run.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::run
* @see app/Http/Controllers/Backup/BackupController.php:53
* @route '/admin/settings/backup/run'
*/
const runForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: run.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::run
* @see app/Http/Controllers/Backup/BackupController.php:53
* @route '/admin/settings/backup/run'
*/
runForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: run.url(options),
    method: 'post',
})

run.form = runForm

/**
* @see \App\Http\Controllers\Backup\BackupController::download
* @see app/Http/Controllers/Backup/BackupController.php:79
* @route '/admin/settings/backup-runs/{backupRun}/download'
*/
export const download = (args: { backupRun: number | { id: number } } | [backupRun: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

download.definition = {
    methods: ["get","head"],
    url: '/admin/settings/backup-runs/{backupRun}/download',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Backup\BackupController::download
* @see app/Http/Controllers/Backup/BackupController.php:79
* @route '/admin/settings/backup-runs/{backupRun}/download'
*/
download.url = (args: { backupRun: number | { id: number } } | [backupRun: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { backupRun: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { backupRun: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            backupRun: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        backupRun: typeof args.backupRun === 'object'
        ? args.backupRun.id
        : args.backupRun,
    }

    return download.definition.url
            .replace('{backupRun}', parsedArgs.backupRun.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Backup\BackupController::download
* @see app/Http/Controllers/Backup/BackupController.php:79
* @route '/admin/settings/backup-runs/{backupRun}/download'
*/
download.get = (args: { backupRun: number | { id: number } } | [backupRun: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::download
* @see app/Http/Controllers/Backup/BackupController.php:79
* @route '/admin/settings/backup-runs/{backupRun}/download'
*/
download.head = (args: { backupRun: number | { id: number } } | [backupRun: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: download.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::download
* @see app/Http/Controllers/Backup/BackupController.php:79
* @route '/admin/settings/backup-runs/{backupRun}/download'
*/
const downloadForm = (args: { backupRun: number | { id: number } } | [backupRun: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::download
* @see app/Http/Controllers/Backup/BackupController.php:79
* @route '/admin/settings/backup-runs/{backupRun}/download'
*/
downloadForm.get = (args: { backupRun: number | { id: number } } | [backupRun: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::download
* @see app/Http/Controllers/Backup/BackupController.php:79
* @route '/admin/settings/backup-runs/{backupRun}/download'
*/
downloadForm.head = (args: { backupRun: number | { id: number } } | [backupRun: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

download.form = downloadForm

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/backup'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/admin/settings/backup',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/backup'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/backup'
*/
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Setting\SettingController::update
* @see app/Http/Controllers/Setting/SettingController.php:40
* @route '/admin/settings/backup'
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
* @route '/admin/settings/backup'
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

const backup = {
    edit: Object.assign(edit, edit),
    run: Object.assign(run, run),
    download: Object.assign(download, download),
    update: Object.assign(update, update),
}

export default backup