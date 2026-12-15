import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\QrCode\QrCodeController::verify
* @see app/Http/Controllers/QrCode/QrCodeController.php:107
* @route '/verify/qr/{token}'
*/
export const verify = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: verify.url(args, options),
    method: 'get',
})

verify.definition = {
    methods: ["get","head"],
    url: '/verify/qr/{token}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::verify
* @see app/Http/Controllers/QrCode/QrCodeController.php:107
* @route '/verify/qr/{token}'
*/
verify.url = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { token: args }
    }

    if (Array.isArray(args)) {
        args = {
            token: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        token: args.token,
    }

    return verify.definition.url
            .replace('{token}', parsedArgs.token.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::verify
* @see app/Http/Controllers/QrCode/QrCodeController.php:107
* @route '/verify/qr/{token}'
*/
verify.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: verify.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::verify
* @see app/Http/Controllers/QrCode/QrCodeController.php:107
* @route '/verify/qr/{token}'
*/
verify.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: verify.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::verify
* @see app/Http/Controllers/QrCode/QrCodeController.php:107
* @route '/verify/qr/{token}'
*/
const verifyForm = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: verify.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::verify
* @see app/Http/Controllers/QrCode/QrCodeController.php:107
* @route '/verify/qr/{token}'
*/
verifyForm.get = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: verify.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::verify
* @see app/Http/Controllers/QrCode/QrCodeController.php:107
* @route '/verify/qr/{token}'
*/
verifyForm.head = (args: { token: string | number } | [token: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: verify.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

verify.form = verifyForm

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::index
* @see app/Http/Controllers/QrCode/QrCodeController.php:33
* @route '/qr-codes'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/qr-codes',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::index
* @see app/Http/Controllers/QrCode/QrCodeController.php:33
* @route '/qr-codes'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::index
* @see app/Http/Controllers/QrCode/QrCodeController.php:33
* @route '/qr-codes'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::index
* @see app/Http/Controllers/QrCode/QrCodeController.php:33
* @route '/qr-codes'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::index
* @see app/Http/Controllers/QrCode/QrCodeController.php:33
* @route '/qr-codes'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::index
* @see app/Http/Controllers/QrCode/QrCodeController.php:33
* @route '/qr-codes'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::index
* @see app/Http/Controllers/QrCode/QrCodeController.php:33
* @route '/qr-codes'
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
* @see \App\Http\Controllers\QrCode\QrCodeController::store
* @see app/Http/Controllers/QrCode/QrCodeController.php:54
* @route '/qr-codes'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/qr-codes',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::store
* @see app/Http/Controllers/QrCode/QrCodeController.php:54
* @route '/qr-codes'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::store
* @see app/Http/Controllers/QrCode/QrCodeController.php:54
* @route '/qr-codes'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::store
* @see app/Http/Controllers/QrCode/QrCodeController.php:54
* @route '/qr-codes'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::store
* @see app/Http/Controllers/QrCode/QrCodeController.php:54
* @route '/qr-codes'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::revoke
* @see app/Http/Controllers/QrCode/QrCodeController.php:79
* @route '/qr-codes/{qrCode}/revoke'
*/
export const revoke = (args: { qrCode: number | { id: number } } | [qrCode: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: revoke.url(args, options),
    method: 'post',
})

revoke.definition = {
    methods: ["post"],
    url: '/qr-codes/{qrCode}/revoke',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::revoke
* @see app/Http/Controllers/QrCode/QrCodeController.php:79
* @route '/qr-codes/{qrCode}/revoke'
*/
revoke.url = (args: { qrCode: number | { id: number } } | [qrCode: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { qrCode: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { qrCode: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            qrCode: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        qrCode: typeof args.qrCode === 'object'
        ? args.qrCode.id
        : args.qrCode,
    }

    return revoke.definition.url
            .replace('{qrCode}', parsedArgs.qrCode.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::revoke
* @see app/Http/Controllers/QrCode/QrCodeController.php:79
* @route '/qr-codes/{qrCode}/revoke'
*/
revoke.post = (args: { qrCode: number | { id: number } } | [qrCode: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: revoke.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::revoke
* @see app/Http/Controllers/QrCode/QrCodeController.php:79
* @route '/qr-codes/{qrCode}/revoke'
*/
const revokeForm = (args: { qrCode: number | { id: number } } | [qrCode: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: revoke.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::revoke
* @see app/Http/Controllers/QrCode/QrCodeController.php:79
* @route '/qr-codes/{qrCode}/revoke'
*/
revokeForm.post = (args: { qrCode: number | { id: number } } | [qrCode: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: revoke.url(args, options),
    method: 'post',
})

revoke.form = revokeForm

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::destroy
* @see app/Http/Controllers/QrCode/QrCodeController.php:93
* @route '/qr-codes/{qrCode}'
*/
export const destroy = (args: { qrCode: number | { id: number } } | [qrCode: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/qr-codes/{qrCode}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::destroy
* @see app/Http/Controllers/QrCode/QrCodeController.php:93
* @route '/qr-codes/{qrCode}'
*/
destroy.url = (args: { qrCode: number | { id: number } } | [qrCode: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { qrCode: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { qrCode: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            qrCode: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        qrCode: typeof args.qrCode === 'object'
        ? args.qrCode.id
        : args.qrCode,
    }

    return destroy.definition.url
            .replace('{qrCode}', parsedArgs.qrCode.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::destroy
* @see app/Http/Controllers/QrCode/QrCodeController.php:93
* @route '/qr-codes/{qrCode}'
*/
destroy.delete = (args: { qrCode: number | { id: number } } | [qrCode: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::destroy
* @see app/Http/Controllers/QrCode/QrCodeController.php:93
* @route '/qr-codes/{qrCode}'
*/
const destroyForm = (args: { qrCode: number | { id: number } } | [qrCode: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\QrCode\QrCodeController::destroy
* @see app/Http/Controllers/QrCode/QrCodeController.php:93
* @route '/qr-codes/{qrCode}'
*/
destroyForm.delete = (args: { qrCode: number | { id: number } } | [qrCode: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const qrCodes = {
    verify: Object.assign(verify, verify),
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    revoke: Object.assign(revoke, revoke),
    destroy: Object.assign(destroy, destroy),
}

export default qrCodes