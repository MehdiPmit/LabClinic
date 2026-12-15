import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Backup\BackupController::index
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/settings/backup',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Backup\BackupController::index
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Backup\BackupController::index
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::index
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::index
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::index
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Backup\BackupController::index
* @see app/Http/Controllers/Backup/BackupController.php:34
* @route '/admin/settings/backup'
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

const BackupController = { index, run, download }

export default BackupController