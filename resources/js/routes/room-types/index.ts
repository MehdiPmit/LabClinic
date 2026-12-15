import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Room\RoomTypeController::store
* @see app/Http/Controllers/Room/RoomTypeController.php:21
* @route '/room-types'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/room-types',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Room\RoomTypeController::store
* @see app/Http/Controllers/Room/RoomTypeController.php:21
* @route '/room-types'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomTypeController::store
* @see app/Http/Controllers/Room/RoomTypeController.php:21
* @route '/room-types'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomTypeController::store
* @see app/Http/Controllers/Room/RoomTypeController.php:21
* @route '/room-types'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomTypeController::store
* @see app/Http/Controllers/Room/RoomTypeController.php:21
* @route '/room-types'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Room\RoomTypeController::update
* @see app/Http/Controllers/Room/RoomTypeController.php:35
* @route '/room-types/{roomType}'
*/
export const update = (args: { roomType: number | { id: number } } | [roomType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/room-types/{roomType}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Room\RoomTypeController::update
* @see app/Http/Controllers/Room/RoomTypeController.php:35
* @route '/room-types/{roomType}'
*/
update.url = (args: { roomType: number | { id: number } } | [roomType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { roomType: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { roomType: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            roomType: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        roomType: typeof args.roomType === 'object'
        ? args.roomType.id
        : args.roomType,
    }

    return update.definition.url
            .replace('{roomType}', parsedArgs.roomType.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomTypeController::update
* @see app/Http/Controllers/Room/RoomTypeController.php:35
* @route '/room-types/{roomType}'
*/
update.patch = (args: { roomType: number | { id: number } } | [roomType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Room\RoomTypeController::update
* @see app/Http/Controllers/Room/RoomTypeController.php:35
* @route '/room-types/{roomType}'
*/
const updateForm = (args: { roomType: number | { id: number } } | [roomType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomTypeController::update
* @see app/Http/Controllers/Room/RoomTypeController.php:35
* @route '/room-types/{roomType}'
*/
updateForm.patch = (args: { roomType: number | { id: number } } | [roomType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Room\RoomTypeController::destroy
* @see app/Http/Controllers/Room/RoomTypeController.php:49
* @route '/room-types/{roomType}'
*/
export const destroy = (args: { roomType: number | { id: number } } | [roomType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/room-types/{roomType}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Room\RoomTypeController::destroy
* @see app/Http/Controllers/Room/RoomTypeController.php:49
* @route '/room-types/{roomType}'
*/
destroy.url = (args: { roomType: number | { id: number } } | [roomType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { roomType: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { roomType: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            roomType: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        roomType: typeof args.roomType === 'object'
        ? args.roomType.id
        : args.roomType,
    }

    return destroy.definition.url
            .replace('{roomType}', parsedArgs.roomType.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomTypeController::destroy
* @see app/Http/Controllers/Room/RoomTypeController.php:49
* @route '/room-types/{roomType}'
*/
destroy.delete = (args: { roomType: number | { id: number } } | [roomType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Room\RoomTypeController::destroy
* @see app/Http/Controllers/Room/RoomTypeController.php:49
* @route '/room-types/{roomType}'
*/
const destroyForm = (args: { roomType: number | { id: number } } | [roomType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomTypeController::destroy
* @see app/Http/Controllers/Room/RoomTypeController.php:49
* @route '/room-types/{roomType}'
*/
destroyForm.delete = (args: { roomType: number | { id: number } } | [roomType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const roomTypes = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    destroy: Object.assign(destroy, destroy),
}

export default roomTypes