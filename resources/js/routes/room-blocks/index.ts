import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Room\RoomBlockController::store
* @see app/Http/Controllers/Room/RoomBlockController.php:21
* @route '/room-blocks'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/room-blocks',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Room\RoomBlockController::store
* @see app/Http/Controllers/Room/RoomBlockController.php:21
* @route '/room-blocks'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBlockController::store
* @see app/Http/Controllers/Room/RoomBlockController.php:21
* @route '/room-blocks'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBlockController::store
* @see app/Http/Controllers/Room/RoomBlockController.php:21
* @route '/room-blocks'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBlockController::store
* @see app/Http/Controllers/Room/RoomBlockController.php:21
* @route '/room-blocks'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Room\RoomBlockController::update
* @see app/Http/Controllers/Room/RoomBlockController.php:35
* @route '/room-blocks/{roomBlock}'
*/
export const update = (args: { roomBlock: number | { id: number } } | [roomBlock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/room-blocks/{roomBlock}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Room\RoomBlockController::update
* @see app/Http/Controllers/Room/RoomBlockController.php:35
* @route '/room-blocks/{roomBlock}'
*/
update.url = (args: { roomBlock: number | { id: number } } | [roomBlock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { roomBlock: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { roomBlock: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            roomBlock: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        roomBlock: typeof args.roomBlock === 'object'
        ? args.roomBlock.id
        : args.roomBlock,
    }

    return update.definition.url
            .replace('{roomBlock}', parsedArgs.roomBlock.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBlockController::update
* @see app/Http/Controllers/Room/RoomBlockController.php:35
* @route '/room-blocks/{roomBlock}'
*/
update.patch = (args: { roomBlock: number | { id: number } } | [roomBlock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Room\RoomBlockController::update
* @see app/Http/Controllers/Room/RoomBlockController.php:35
* @route '/room-blocks/{roomBlock}'
*/
const updateForm = (args: { roomBlock: number | { id: number } } | [roomBlock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBlockController::update
* @see app/Http/Controllers/Room/RoomBlockController.php:35
* @route '/room-blocks/{roomBlock}'
*/
updateForm.patch = (args: { roomBlock: number | { id: number } } | [roomBlock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Room\RoomBlockController::destroy
* @see app/Http/Controllers/Room/RoomBlockController.php:49
* @route '/room-blocks/{roomBlock}'
*/
export const destroy = (args: { roomBlock: number | { id: number } } | [roomBlock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/room-blocks/{roomBlock}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Room\RoomBlockController::destroy
* @see app/Http/Controllers/Room/RoomBlockController.php:49
* @route '/room-blocks/{roomBlock}'
*/
destroy.url = (args: { roomBlock: number | { id: number } } | [roomBlock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { roomBlock: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { roomBlock: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            roomBlock: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        roomBlock: typeof args.roomBlock === 'object'
        ? args.roomBlock.id
        : args.roomBlock,
    }

    return destroy.definition.url
            .replace('{roomBlock}', parsedArgs.roomBlock.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBlockController::destroy
* @see app/Http/Controllers/Room/RoomBlockController.php:49
* @route '/room-blocks/{roomBlock}'
*/
destroy.delete = (args: { roomBlock: number | { id: number } } | [roomBlock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Room\RoomBlockController::destroy
* @see app/Http/Controllers/Room/RoomBlockController.php:49
* @route '/room-blocks/{roomBlock}'
*/
const destroyForm = (args: { roomBlock: number | { id: number } } | [roomBlock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBlockController::destroy
* @see app/Http/Controllers/Room/RoomBlockController.php:49
* @route '/room-blocks/{roomBlock}'
*/
destroyForm.delete = (args: { roomBlock: number | { id: number } } | [roomBlock: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const roomBlocks = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default roomBlocks