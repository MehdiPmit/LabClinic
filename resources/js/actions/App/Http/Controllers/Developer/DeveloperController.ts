import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Developer\DeveloperController::index
* @see app/Http/Controllers/Developer/DeveloperController.php:36
* @route '/admin/settings/developer'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/admin/settings/developer',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Developer\DeveloperController::index
* @see app/Http/Controllers/Developer/DeveloperController.php:36
* @route '/admin/settings/developer'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Developer\DeveloperController::index
* @see app/Http/Controllers/Developer/DeveloperController.php:36
* @route '/admin/settings/developer'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Developer\DeveloperController::index
* @see app/Http/Controllers/Developer/DeveloperController.php:36
* @route '/admin/settings/developer'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Developer\DeveloperController::index
* @see app/Http/Controllers/Developer/DeveloperController.php:36
* @route '/admin/settings/developer'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Developer\DeveloperController::index
* @see app/Http/Controllers/Developer/DeveloperController.php:36
* @route '/admin/settings/developer'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Developer\DeveloperController::index
* @see app/Http/Controllers/Developer/DeveloperController.php:36
* @route '/admin/settings/developer'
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
* @see \App\Http\Controllers\Developer\DeveloperController::maintenance
* @see app/Http/Controllers/Developer/DeveloperController.php:57
* @route '/admin/settings/developer/maintenance/{action}'
*/
export const maintenance = (args: { action: string | number } | [action: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: maintenance.url(args, options),
    method: 'post',
})

maintenance.definition = {
    methods: ["post"],
    url: '/admin/settings/developer/maintenance/{action}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Developer\DeveloperController::maintenance
* @see app/Http/Controllers/Developer/DeveloperController.php:57
* @route '/admin/settings/developer/maintenance/{action}'
*/
maintenance.url = (args: { action: string | number } | [action: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { action: args }
    }

    if (Array.isArray(args)) {
        args = {
            action: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        action: args.action,
    }

    return maintenance.definition.url
            .replace('{action}', parsedArgs.action.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Developer\DeveloperController::maintenance
* @see app/Http/Controllers/Developer/DeveloperController.php:57
* @route '/admin/settings/developer/maintenance/{action}'
*/
maintenance.post = (args: { action: string | number } | [action: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: maintenance.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Developer\DeveloperController::maintenance
* @see app/Http/Controllers/Developer/DeveloperController.php:57
* @route '/admin/settings/developer/maintenance/{action}'
*/
const maintenanceForm = (args: { action: string | number } | [action: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: maintenance.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Developer\DeveloperController::maintenance
* @see app/Http/Controllers/Developer/DeveloperController.php:57
* @route '/admin/settings/developer/maintenance/{action}'
*/
maintenanceForm.post = (args: { action: string | number } | [action: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: maintenance.url(args, options),
    method: 'post',
})

maintenance.form = maintenanceForm

/**
* @see \App\Http\Controllers\Developer\DeveloperController::maintenanceMode
* @see app/Http/Controllers/Developer/DeveloperController.php:86
* @route '/admin/settings/developer/maintenance-mode'
*/
export const maintenanceMode = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: maintenanceMode.url(options),
    method: 'post',
})

maintenanceMode.definition = {
    methods: ["post"],
    url: '/admin/settings/developer/maintenance-mode',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Developer\DeveloperController::maintenanceMode
* @see app/Http/Controllers/Developer/DeveloperController.php:86
* @route '/admin/settings/developer/maintenance-mode'
*/
maintenanceMode.url = (options?: RouteQueryOptions) => {
    return maintenanceMode.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Developer\DeveloperController::maintenanceMode
* @see app/Http/Controllers/Developer/DeveloperController.php:86
* @route '/admin/settings/developer/maintenance-mode'
*/
maintenanceMode.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: maintenanceMode.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Developer\DeveloperController::maintenanceMode
* @see app/Http/Controllers/Developer/DeveloperController.php:86
* @route '/admin/settings/developer/maintenance-mode'
*/
const maintenanceModeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: maintenanceMode.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Developer\DeveloperController::maintenanceMode
* @see app/Http/Controllers/Developer/DeveloperController.php:86
* @route '/admin/settings/developer/maintenance-mode'
*/
maintenanceModeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: maintenanceMode.url(options),
    method: 'post',
})

maintenanceMode.form = maintenanceModeForm

const DeveloperController = { index, maintenance, maintenanceMode }

export default DeveloperController