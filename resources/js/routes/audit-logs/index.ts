import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::index
* @see app/Http/Controllers/AuditLog/AuditLogController.php:26
* @route '/audit-logs'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/audit-logs',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::index
* @see app/Http/Controllers/AuditLog/AuditLogController.php:26
* @route '/audit-logs'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::index
* @see app/Http/Controllers/AuditLog/AuditLogController.php:26
* @route '/audit-logs'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::index
* @see app/Http/Controllers/AuditLog/AuditLogController.php:26
* @route '/audit-logs'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::index
* @see app/Http/Controllers/AuditLog/AuditLogController.php:26
* @route '/audit-logs'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::index
* @see app/Http/Controllers/AuditLog/AuditLogController.php:26
* @route '/audit-logs'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::index
* @see app/Http/Controllers/AuditLog/AuditLogController.php:26
* @route '/audit-logs'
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
* @see \App\Http\Controllers\AuditLog\AuditLogController::prune
* @see app/Http/Controllers/AuditLog/AuditLogController.php:66
* @route '/audit-logs/prune'
*/
export const prune = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: prune.url(options),
    method: 'post',
})

prune.definition = {
    methods: ["post"],
    url: '/audit-logs/prune',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::prune
* @see app/Http/Controllers/AuditLog/AuditLogController.php:66
* @route '/audit-logs/prune'
*/
prune.url = (options?: RouteQueryOptions) => {
    return prune.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::prune
* @see app/Http/Controllers/AuditLog/AuditLogController.php:66
* @route '/audit-logs/prune'
*/
prune.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: prune.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::prune
* @see app/Http/Controllers/AuditLog/AuditLogController.php:66
* @route '/audit-logs/prune'
*/
const pruneForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: prune.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::prune
* @see app/Http/Controllers/AuditLog/AuditLogController.php:66
* @route '/audit-logs/prune'
*/
pruneForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: prune.url(options),
    method: 'post',
})

prune.form = pruneForm

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::show
* @see app/Http/Controllers/AuditLog/AuditLogController.php:59
* @route '/audit-logs/{audit_log}'
*/
export const show = (args: { audit_log: number | { id: number } } | [audit_log: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/audit-logs/{audit_log}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::show
* @see app/Http/Controllers/AuditLog/AuditLogController.php:59
* @route '/audit-logs/{audit_log}'
*/
show.url = (args: { audit_log: number | { id: number } } | [audit_log: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { audit_log: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { audit_log: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            audit_log: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        audit_log: typeof args.audit_log === 'object'
        ? args.audit_log.id
        : args.audit_log,
    }

    return show.definition.url
            .replace('{audit_log}', parsedArgs.audit_log.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::show
* @see app/Http/Controllers/AuditLog/AuditLogController.php:59
* @route '/audit-logs/{audit_log}'
*/
show.get = (args: { audit_log: number | { id: number } } | [audit_log: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::show
* @see app/Http/Controllers/AuditLog/AuditLogController.php:59
* @route '/audit-logs/{audit_log}'
*/
show.head = (args: { audit_log: number | { id: number } } | [audit_log: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::show
* @see app/Http/Controllers/AuditLog/AuditLogController.php:59
* @route '/audit-logs/{audit_log}'
*/
const showForm = (args: { audit_log: number | { id: number } } | [audit_log: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::show
* @see app/Http/Controllers/AuditLog/AuditLogController.php:59
* @route '/audit-logs/{audit_log}'
*/
showForm.get = (args: { audit_log: number | { id: number } } | [audit_log: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AuditLog\AuditLogController::show
* @see app/Http/Controllers/AuditLog/AuditLogController.php:59
* @route '/audit-logs/{audit_log}'
*/
showForm.head = (args: { audit_log: number | { id: number } } | [audit_log: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

const auditLogs = {
    index: Object.assign(index, index),
    prune: Object.assign(prune, prune),
    show: Object.assign(show, show),
}

export default auditLogs