import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Setup\SetupController::test
* @see app/Http/Controllers/Setup/SetupController.php:78
* @route '/setup/database/test'
*/
export const test = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(options),
    method: 'post',
})

test.definition = {
    methods: ["post"],
    url: '/setup/database/test',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setup\SetupController::test
* @see app/Http/Controllers/Setup/SetupController.php:78
* @route '/setup/database/test'
*/
test.url = (options?: RouteQueryOptions) => {
    return test.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setup\SetupController::test
* @see app/Http/Controllers/Setup/SetupController.php:78
* @route '/setup/database/test'
*/
test.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::test
* @see app/Http/Controllers/Setup/SetupController.php:78
* @route '/setup/database/test'
*/
const testForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: test.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setup\SetupController::test
* @see app/Http/Controllers/Setup/SetupController.php:78
* @route '/setup/database/test'
*/
testForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: test.url(options),
    method: 'post',
})

test.form = testForm
