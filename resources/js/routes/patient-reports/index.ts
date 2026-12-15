import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Clinical\PatientReportController::index
* @see app/Http/Controllers/Clinical/PatientReportController.php:33
* @route '/patient-reports'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/patient-reports',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::index
* @see app/Http/Controllers/Clinical/PatientReportController.php:33
* @route '/patient-reports'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::index
* @see app/Http/Controllers/Clinical/PatientReportController.php:33
* @route '/patient-reports'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::index
* @see app/Http/Controllers/Clinical/PatientReportController.php:33
* @route '/patient-reports'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::index
* @see app/Http/Controllers/Clinical/PatientReportController.php:33
* @route '/patient-reports'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::index
* @see app/Http/Controllers/Clinical/PatientReportController.php:33
* @route '/patient-reports'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::index
* @see app/Http/Controllers/Clinical/PatientReportController.php:33
* @route '/patient-reports'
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
* @see \App\Http\Controllers\Clinical\PatientReportController::store
* @see app/Http/Controllers/Clinical/PatientReportController.php:70
* @route '/patient-reports'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/patient-reports',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::store
* @see app/Http/Controllers/Clinical/PatientReportController.php:70
* @route '/patient-reports'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::store
* @see app/Http/Controllers/Clinical/PatientReportController.php:70
* @route '/patient-reports'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::store
* @see app/Http/Controllers/Clinical/PatientReportController.php:70
* @route '/patient-reports'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::store
* @see app/Http/Controllers/Clinical/PatientReportController.php:70
* @route '/patient-reports'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::download
* @see app/Http/Controllers/Clinical/PatientReportController.php:98
* @route '/patient-reports/{patientReport}/download'
*/
export const download = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

download.definition = {
    methods: ["get","head"],
    url: '/patient-reports/{patientReport}/download',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::download
* @see app/Http/Controllers/Clinical/PatientReportController.php:98
* @route '/patient-reports/{patientReport}/download'
*/
download.url = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { patientReport: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { patientReport: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            patientReport: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        patientReport: typeof args.patientReport === 'object'
        ? args.patientReport.id
        : args.patientReport,
    }

    return download.definition.url
            .replace('{patientReport}', parsedArgs.patientReport.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::download
* @see app/Http/Controllers/Clinical/PatientReportController.php:98
* @route '/patient-reports/{patientReport}/download'
*/
download.get = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::download
* @see app/Http/Controllers/Clinical/PatientReportController.php:98
* @route '/patient-reports/{patientReport}/download'
*/
download.head = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: download.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::download
* @see app/Http/Controllers/Clinical/PatientReportController.php:98
* @route '/patient-reports/{patientReport}/download'
*/
const downloadForm = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::download
* @see app/Http/Controllers/Clinical/PatientReportController.php:98
* @route '/patient-reports/{patientReport}/download'
*/
downloadForm.get = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::download
* @see app/Http/Controllers/Clinical/PatientReportController.php:98
* @route '/patient-reports/{patientReport}/download'
*/
downloadForm.head = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\Clinical\PatientReportController::update
* @see app/Http/Controllers/Clinical/PatientReportController.php:84
* @route '/patient-reports/{patientReport}'
*/
export const update = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/patient-reports/{patientReport}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::update
* @see app/Http/Controllers/Clinical/PatientReportController.php:84
* @route '/patient-reports/{patientReport}'
*/
update.url = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { patientReport: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { patientReport: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            patientReport: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        patientReport: typeof args.patientReport === 'object'
        ? args.patientReport.id
        : args.patientReport,
    }

    return update.definition.url
            .replace('{patientReport}', parsedArgs.patientReport.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::update
* @see app/Http/Controllers/Clinical/PatientReportController.php:84
* @route '/patient-reports/{patientReport}'
*/
update.patch = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::update
* @see app/Http/Controllers/Clinical/PatientReportController.php:84
* @route '/patient-reports/{patientReport}'
*/
const updateForm = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::update
* @see app/Http/Controllers/Clinical/PatientReportController.php:84
* @route '/patient-reports/{patientReport}'
*/
updateForm.patch = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::destroy
* @see app/Http/Controllers/Clinical/PatientReportController.php:110
* @route '/patient-reports/{patientReport}'
*/
export const destroy = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/patient-reports/{patientReport}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::destroy
* @see app/Http/Controllers/Clinical/PatientReportController.php:110
* @route '/patient-reports/{patientReport}'
*/
destroy.url = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { patientReport: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { patientReport: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            patientReport: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        patientReport: typeof args.patientReport === 'object'
        ? args.patientReport.id
        : args.patientReport,
    }

    return destroy.definition.url
            .replace('{patientReport}', parsedArgs.patientReport.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::destroy
* @see app/Http/Controllers/Clinical/PatientReportController.php:110
* @route '/patient-reports/{patientReport}'
*/
destroy.delete = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::destroy
* @see app/Http/Controllers/Clinical/PatientReportController.php:110
* @route '/patient-reports/{patientReport}'
*/
const destroyForm = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\PatientReportController::destroy
* @see app/Http/Controllers/Clinical/PatientReportController.php:110
* @route '/patient-reports/{patientReport}'
*/
destroyForm.delete = (args: { patientReport: number | { id: number } } | [patientReport: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const patientReports = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    download: Object.assign(download, download),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default patientReports