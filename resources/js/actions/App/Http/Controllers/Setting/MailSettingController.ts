import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Setting\MailSettingController::test
* @see app/Http/Controllers/Setting/MailSettingController.php:18
* @route '/admin/settings/mail/test'
*/
export const test = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(options),
    method: 'post',
})

test.definition = {
    methods: ["post"],
    url: '/admin/settings/mail/test',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Setting\MailSettingController::test
* @see app/Http/Controllers/Setting/MailSettingController.php:18
* @route '/admin/settings/mail/test'
*/
test.url = (options?: RouteQueryOptions) => {
    return test.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Setting\MailSettingController::test
* @see app/Http/Controllers/Setting/MailSettingController.php:18
* @route '/admin/settings/mail/test'
*/
test.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setting\MailSettingController::test
* @see app/Http/Controllers/Setting/MailSettingController.php:18
* @route '/admin/settings/mail/test'
*/
const testForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: test.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Setting\MailSettingController::test
* @see app/Http/Controllers/Setting/MailSettingController.php:18
* @route '/admin/settings/mail/test'
*/
testForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: test.url(options),
    method: 'post',
})

test.form = testForm

const MailSettingController = { test }

export default MailSettingController