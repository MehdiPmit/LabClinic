import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Setup\SetupController::show
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/setup',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::show
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::show
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::show
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::show
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::show
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::show
* @see app/Http/Controllers/Setup/SetupController.php:32
* @route '/setup'
*/
showForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\Setup\SetupController::generateKey
* @see app/Http/Controllers/Setup/SetupController.php:63
* @route '/setup/environment'
*/
export const generateKey = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generateKey.url(options),
    method: 'post',
})

generateKey.definition = {
    methods: ["post"],
    url: '/setup/environment',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::generateKey
* @see app/Http/Controllers/Setup/SetupController.php:63
* @route '/setup/environment'
*/
generateKey.url = (options?: RouteQueryOptions) => {
    return generateKey.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::generateKey
* @see app/Http/Controllers/Setup/SetupController.php:63
* @route '/setup/environment'
*/
generateKey.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generateKey.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::generateKey
* @see app/Http/Controllers/Setup/SetupController.php:63
* @route '/setup/environment'
*/
const generateKeyForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: generateKey.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::generateKey
* @see app/Http/Controllers/Setup/SetupController.php:63
* @route '/setup/environment'
*/
generateKeyForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: generateKey.url(options),
    method: 'post',
})

generateKey.form = generateKeyForm

/**
* @see \App\Http\Controllers\Setup\SetupController::testDatabase
* @see app/Http/Controllers/Setup/SetupController.php:78
* @route '/setup/database/test'
*/
export const testDatabase = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: testDatabase.url(options),
    method: 'post',
})

testDatabase.definition = {
    methods: ["post"],
    url: '/setup/database/test',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::testDatabase
* @see app/Http/Controllers/Setup/SetupController.php:78
* @route '/setup/database/test'
*/
testDatabase.url = (options?: RouteQueryOptions) => {
    return testDatabase.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::testDatabase
* @see app/Http/Controllers/Setup/SetupController.php:78
* @route '/setup/database/test'
*/
testDatabase.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: testDatabase.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::testDatabase
* @see app/Http/Controllers/Setup/SetupController.php:78
* @route '/setup/database/test'
*/
const testDatabaseForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: testDatabase.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::testDatabase
* @see app/Http/Controllers/Setup/SetupController.php:78
* @route '/setup/database/test'
*/
testDatabaseForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: testDatabase.url(options),
    method: 'post',
})

testDatabase.form = testDatabaseForm

/**
* @see \App\Http\Controllers\Setup\SetupController::storeDatabase
* @see app/Http/Controllers/Setup/SetupController.php:93
* @route '/setup/database'
*/
export const storeDatabase = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeDatabase.url(options),
    method: 'post',
})

storeDatabase.definition = {
    methods: ["post"],
    url: '/setup/database',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::storeDatabase
* @see app/Http/Controllers/Setup/SetupController.php:93
* @route '/setup/database'
*/
storeDatabase.url = (options?: RouteQueryOptions) => {
    return storeDatabase.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::storeDatabase
* @see app/Http/Controllers/Setup/SetupController.php:93
* @route '/setup/database'
*/
storeDatabase.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeDatabase.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::storeDatabase
* @see app/Http/Controllers/Setup/SetupController.php:93
* @route '/setup/database'
*/
const storeDatabaseForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeDatabase.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::storeDatabase
* @see app/Http/Controllers/Setup/SetupController.php:93
* @route '/setup/database'
*/
storeDatabaseForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeDatabase.url(options),
    method: 'post',
})

storeDatabase.form = storeDatabaseForm

/**
* @see \App\Http\Controllers\Setup\SetupController::storeDrivers
* @see app/Http/Controllers/Setup/SetupController.php:115
* @route '/setup/drivers'
*/
export const storeDrivers = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeDrivers.url(options),
    method: 'post',
})

storeDrivers.definition = {
    methods: ["post"],
    url: '/setup/drivers',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::storeDrivers
* @see app/Http/Controllers/Setup/SetupController.php:115
* @route '/setup/drivers'
*/
storeDrivers.url = (options?: RouteQueryOptions) => {
    return storeDrivers.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::storeDrivers
* @see app/Http/Controllers/Setup/SetupController.php:115
* @route '/setup/drivers'
*/
storeDrivers.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeDrivers.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::storeDrivers
* @see app/Http/Controllers/Setup/SetupController.php:115
* @route '/setup/drivers'
*/
const storeDriversForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeDrivers.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::storeDrivers
* @see app/Http/Controllers/Setup/SetupController.php:115
* @route '/setup/drivers'
*/
storeDriversForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeDrivers.url(options),
    method: 'post',
})

storeDrivers.form = storeDriversForm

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

const SetupController = { show, generateKey, testDatabase, storeDatabase, storeDrivers, migrate, store }

export default SetupController