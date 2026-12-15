import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Billing\BillController::sales
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
export const sales = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sales.url(options),
    method: 'get',
})

sales.definition = {
    methods: ["get","head"],
    url: '/sales',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Billing\BillController::sales
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
sales.url = (options?: RouteQueryOptions) => {
    return sales.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::sales
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
sales.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: sales.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Billing\BillController::sales
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
sales.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: sales.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Billing\BillController::sales
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
const salesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: sales.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Billing\BillController::sales
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
salesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: sales.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Billing\BillController::sales
* @see app/Http/Controllers/Billing/BillController.php:97
* @route '/sales'
*/
salesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: sales.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

sales.form = salesForm

/**
* @see \App\Http\Controllers\Billing\BillController::updateSaleItem
* @see app/Http/Controllers/Billing/BillController.php:123
* @route '/sales/{billItem}'
*/
export const updateSaleItem = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateSaleItem.url(args, options),
    method: 'patch',
})

updateSaleItem.definition = {
    methods: ["patch"],
    url: '/sales/{billItem}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Billing\BillController::updateSaleItem
* @see app/Http/Controllers/Billing/BillController.php:123
* @route '/sales/{billItem}'
*/
updateSaleItem.url = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { billItem: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { billItem: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            billItem: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        billItem: typeof args.billItem === 'object'
        ? args.billItem.id
        : args.billItem,
    }

    return updateSaleItem.definition.url
            .replace('{billItem}', parsedArgs.billItem.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::updateSaleItem
* @see app/Http/Controllers/Billing/BillController.php:123
* @route '/sales/{billItem}'
*/
updateSaleItem.patch = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: updateSaleItem.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Billing\BillController::updateSaleItem
* @see app/Http/Controllers/Billing/BillController.php:123
* @route '/sales/{billItem}'
*/
const updateSaleItemForm = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateSaleItem.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::updateSaleItem
* @see app/Http/Controllers/Billing/BillController.php:123
* @route '/sales/{billItem}'
*/
updateSaleItemForm.patch = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateSaleItem.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

updateSaleItem.form = updateSaleItemForm

/**
* @see \App\Http\Controllers\Billing\BillController::destroySaleItem
* @see app/Http/Controllers/Billing/BillController.php:137
* @route '/sales/{billItem}'
*/
export const destroySaleItem = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroySaleItem.url(args, options),
    method: 'delete',
})

destroySaleItem.definition = {
    methods: ["delete"],
    url: '/sales/{billItem}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Billing\BillController::destroySaleItem
* @see app/Http/Controllers/Billing/BillController.php:137
* @route '/sales/{billItem}'
*/
destroySaleItem.url = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { billItem: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { billItem: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            billItem: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        billItem: typeof args.billItem === 'object'
        ? args.billItem.id
        : args.billItem,
    }

    return destroySaleItem.definition.url
            .replace('{billItem}', parsedArgs.billItem.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::destroySaleItem
* @see app/Http/Controllers/Billing/BillController.php:137
* @route '/sales/{billItem}'
*/
destroySaleItem.delete = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroySaleItem.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Billing\BillController::destroySaleItem
* @see app/Http/Controllers/Billing/BillController.php:137
* @route '/sales/{billItem}'
*/
const destroySaleItemForm = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroySaleItem.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::destroySaleItem
* @see app/Http/Controllers/Billing/BillController.php:137
* @route '/sales/{billItem}'
*/
destroySaleItemForm.delete = (args: { billItem: number | { id: number } } | [billItem: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroySaleItem.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroySaleItem.form = destroySaleItemForm

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:48
* @route '/bills'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/bills',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:48
* @route '/bills'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:48
* @route '/bills'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:48
* @route '/bills'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:48
* @route '/bills'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:48
* @route '/bills'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Billing\BillController::index
* @see app/Http/Controllers/Billing/BillController.php:48
* @route '/bills'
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
* @see \App\Http\Controllers\Billing\BillController::store
* @see app/Http/Controllers/Billing/BillController.php:167
* @route '/bills'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/bills',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Billing\BillController::store
* @see app/Http/Controllers/Billing/BillController.php:167
* @route '/bills'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::store
* @see app/Http/Controllers/Billing/BillController.php:167
* @route '/bills'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::store
* @see app/Http/Controllers/Billing/BillController.php:167
* @route '/bills'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::store
* @see app/Http/Controllers/Billing/BillController.php:167
* @route '/bills'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Billing\BillController::posStore
* @see app/Http/Controllers/Billing/BillController.php:151
* @route '/bills/pos'
*/
export const posStore = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: posStore.url(options),
    method: 'post',
})

posStore.definition = {
    methods: ["post"],
    url: '/bills/pos',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Billing\BillController::posStore
* @see app/Http/Controllers/Billing/BillController.php:151
* @route '/bills/pos'
*/
posStore.url = (options?: RouteQueryOptions) => {
    return posStore.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::posStore
* @see app/Http/Controllers/Billing/BillController.php:151
* @route '/bills/pos'
*/
posStore.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: posStore.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::posStore
* @see app/Http/Controllers/Billing/BillController.php:151
* @route '/bills/pos'
*/
const posStoreForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: posStore.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::posStore
* @see app/Http/Controllers/Billing/BillController.php:151
* @route '/bills/pos'
*/
posStoreForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: posStore.url(options),
    method: 'post',
})

posStore.form = posStoreForm

/**
* @see \App\Http\Controllers\Billing\BillController::update
* @see app/Http/Controllers/Billing/BillController.php:183
* @route '/bills/{bill}'
*/
export const update = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/bills/{bill}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Billing\BillController::update
* @see app/Http/Controllers/Billing/BillController.php:183
* @route '/bills/{bill}'
*/
update.url = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { bill: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { bill: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            bill: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        bill: typeof args.bill === 'object'
        ? args.bill.id
        : args.bill,
    }

    return update.definition.url
            .replace('{bill}', parsedArgs.bill.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::update
* @see app/Http/Controllers/Billing/BillController.php:183
* @route '/bills/{bill}'
*/
update.patch = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Billing\BillController::update
* @see app/Http/Controllers/Billing/BillController.php:183
* @route '/bills/{bill}'
*/
const updateForm = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::update
* @see app/Http/Controllers/Billing/BillController.php:183
* @route '/bills/{bill}'
*/
updateForm.patch = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Billing\BillController::cancel
* @see app/Http/Controllers/Billing/BillController.php:197
* @route '/bills/{bill}/cancel'
*/
export const cancel = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

cancel.definition = {
    methods: ["post"],
    url: '/bills/{bill}/cancel',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Billing\BillController::cancel
* @see app/Http/Controllers/Billing/BillController.php:197
* @route '/bills/{bill}/cancel'
*/
cancel.url = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { bill: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { bill: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            bill: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        bill: typeof args.bill === 'object'
        ? args.bill.id
        : args.bill,
    }

    return cancel.definition.url
            .replace('{bill}', parsedArgs.bill.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::cancel
* @see app/Http/Controllers/Billing/BillController.php:197
* @route '/bills/{bill}/cancel'
*/
cancel.post = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: cancel.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::cancel
* @see app/Http/Controllers/Billing/BillController.php:197
* @route '/bills/{bill}/cancel'
*/
const cancelForm = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::cancel
* @see app/Http/Controllers/Billing/BillController.php:197
* @route '/bills/{bill}/cancel'
*/
cancelForm.post = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: cancel.url(args, options),
    method: 'post',
})

cancel.form = cancelForm

/**
* @see \App\Http\Controllers\Billing\BillController::destroy
* @see app/Http/Controllers/Billing/BillController.php:211
* @route '/bills/{bill}'
*/
export const destroy = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/bills/{bill}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Billing\BillController::destroy
* @see app/Http/Controllers/Billing/BillController.php:211
* @route '/bills/{bill}'
*/
destroy.url = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { bill: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { bill: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            bill: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        bill: typeof args.bill === 'object'
        ? args.bill.id
        : args.bill,
    }

    return destroy.definition.url
            .replace('{bill}', parsedArgs.bill.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Billing\BillController::destroy
* @see app/Http/Controllers/Billing/BillController.php:211
* @route '/bills/{bill}'
*/
destroy.delete = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Billing\BillController::destroy
* @see app/Http/Controllers/Billing/BillController.php:211
* @route '/bills/{bill}'
*/
const destroyForm = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Billing\BillController::destroy
* @see app/Http/Controllers/Billing/BillController.php:211
* @route '/bills/{bill}'
*/
destroyForm.delete = (args: { bill: number | { id: number } } | [bill: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const BillController = { sales, updateSaleItem, destroySaleItem, index, store, posStore, update, cancel, destroy }

export default BillController