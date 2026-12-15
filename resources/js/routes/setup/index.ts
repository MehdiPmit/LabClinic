import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Setup\SetupController::index
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/setup',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::index
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::index
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::index
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::index
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::index
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::index
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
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
* @see \App\Http\Controllers\Setup\SetupController::environment
* @see app/Http/Controllers/Setup/SetupController.php:63
* @route '/setup/environment'
*/
export const environment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: environment.url(options),
    method: 'post',
})

environment.definition = {
    methods: ["post"],
    url: '/setup/environment',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::environment
* @see app/Http/Controllers/Setup/SetupController.php:63
* @route '/setup/environment'
*/
environment.url = (options?: RouteQueryOptions) => {
    return environment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::environment
* @see app/Http/Controllers/Setup/SetupController.php:63
* @route '/setup/environment'
*/
environment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: environment.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::environment
* @see app/Http/Controllers/Setup/SetupController.php:63
* @route '/setup/environment'
*/
const environmentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: environment.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::environment
* @see app/Http/Controllers/Setup/SetupController.php:63
* @route '/setup/environment'
*/
environmentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: environment.url(options),
    method: 'post',
})

environment.form = environmentForm

/**
* @see \App\Http\Controllers\Setup\SetupController::database
* @see app/Http/Controllers/Setup/SetupController.php:93
* @route '/setup/database'
*/
export const database = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: database.url(options),
    method: 'post',
})

database.definition = {
    methods: ["post"],
    url: '/setup/database',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::database
* @see app/Http/Controllers/Setup/SetupController.php:93
* @route '/setup/database'
*/
database.url = (options?: RouteQueryOptions) => {
    return database.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::database
* @see app/Http/Controllers/Setup/SetupController.php:93
* @route '/setup/database'
*/
database.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: database.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::database
* @see app/Http/Controllers/Setup/SetupController.php:93
* @route '/setup/database'
*/
const databaseForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: database.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::database
* @see app/Http/Controllers/Setup/SetupController.php:93
* @route '/setup/database'
*/
databaseForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: database.url(options),
    method: 'post',
})

database.form = databaseForm

/**
* @see \App\Http\Controllers\Setup\SetupController::drivers
* @see app/Http/Controllers/Setup/SetupController.php:115
* @route '/setup/drivers'
*/
export const drivers = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: drivers.url(options),
    method: 'post',
})

drivers.definition = {
    methods: ["post"],
    url: '/setup/drivers',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::drivers
* @see app/Http/Controllers/Setup/SetupController.php:115
* @route '/setup/drivers'
*/
drivers.url = (options?: RouteQueryOptions) => {
    return drivers.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::drivers
* @see app/Http/Controllers/Setup/SetupController.php:115
* @route '/setup/drivers'
*/
drivers.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: drivers.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::drivers
* @see app/Http/Controllers/Setup/SetupController.php:115
* @route '/setup/drivers'
*/
const driversForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: drivers.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::drivers
* @see app/Http/Controllers/Setup/SetupController.php:115
* @route '/setup/drivers'
*/
driversForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: drivers.url(options),
    method: 'post',
})

drivers.form = driversForm

/**
* @see \App\Http\Controllers\Setup\SetupController::migrate
* @see app/Http/Controllers/Setup/SetupController.php:130
* @route '/setup/migrate'
*/
export const migrate = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: migrate.url(options),
    method: 'post',
})

migrate.definition = {
    methods: ["post"],
    url: '/setup/migrate',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::migrate
* @see app/Http/Controllers/Setup/SetupController.php:130
* @route '/setup/migrate'
*/
migrate.url = (options?: RouteQueryOptions) => {
    return migrate.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::migrate
* @see app/Http/Controllers/Setup/SetupController.php:130
* @route '/setup/migrate'
*/
migrate.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: migrate.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::migrate
* @see app/Http/Controllers/Setup/SetupController.php:130
* @route '/setup/migrate'
*/
const migrateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: migrate.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::migrate
* @see app/Http/Controllers/Setup/SetupController.php:130
* @route '/setup/migrate'
*/
migrateForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: migrate.url(options),
    method: 'post',
})

migrate.form = migrateForm

/**
* @see \App\Http\Controllers\Setup\SetupController::store
* @see app/Http/Controllers/Setup/SetupController.php:153
* @route '/setup'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/setup',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::store
* @see app/Http/Controllers/Setup/SetupController.php:153
* @route '/setup'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::store
* @see app/Http/Controllers/Setup/SetupController.php:153
* @route '/setup'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::store
* @see app/Http/Controllers/Setup/SetupController.php:153
* @route '/setup'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::store
* @see app/Http/Controllers/Setup/SetupController.php:153
* @route '/setup'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

const setup = {
    index: Object.assign(index, index),
    environment: Object.assign(environment, environment),
    database: Object.assign(database, database),
    drivers: Object.assign(drivers, drivers),
    migrate: Object.assign(migrate, migrate),
    store: Object.assign(store, store),
}

export default setup