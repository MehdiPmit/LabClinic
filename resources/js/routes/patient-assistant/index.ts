import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Assistant\PatientAssistantController::index
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:20
* @route '/patient-assistant'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/patient-assistant',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Assistant\PatientAssistantController::index
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:20
* @route '/patient-assistant'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Assistant\PatientAssistantController::index
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:20
* @route '/patient-assistant'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Assistant\PatientAssistantController::index
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:20
* @route '/patient-assistant'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Assistant\PatientAssistantController::index
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:20
* @route '/patient-assistant'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Assistant\PatientAssistantController::index
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:20
* @route '/patient-assistant'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Assistant\PatientAssistantController::index
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:20
* @route '/patient-assistant'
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
* @see \App\Http\Controllers\Assistant\PatientAssistantController::store
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:40
* @route '/patient-assistant'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/patient-assistant',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Assistant\PatientAssistantController::store
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:40
* @route '/patient-assistant'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Assistant\PatientAssistantController::store
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:40
* @route '/patient-assistant'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Assistant\PatientAssistantController::store
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:40
* @route '/patient-assistant'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Assistant\PatientAssistantController::store
* @see app/Http/Controllers/Assistant/PatientAssistantController.php:40
* @route '/patient-assistant'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

const patientAssistant = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
}

export default patientAssistant