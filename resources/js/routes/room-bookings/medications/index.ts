import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:132
* @route '/room-bookings/{roomBooking}/medications'
*/
export const store = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/room-bookings/{roomBooking}/medications',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:132
* @route '/room-bookings/{roomBooking}/medications'
*/
store.url = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { roomBooking: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { roomBooking: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            roomBooking: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        roomBooking: typeof args.roomBooking === 'object'
        ? args.roomBooking.id
        : args.roomBooking,
    }

    return store.definition.url
            .replace('{roomBooking}', parsedArgs.roomBooking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:132
* @route '/room-bookings/{roomBooking}/medications'
*/
store.post = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:132
* @route '/room-bookings/{roomBooking}/medications'
*/
const storeForm = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:132
* @route '/room-bookings/{roomBooking}/medications'
*/
storeForm.post = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:146
* @route '/room-bookings/{roomBooking}/medications/{medication}'
*/
export const destroy = (args: { roomBooking: number | { id: number }, medication: number | { id: number } } | [roomBooking: number | { id: number }, medication: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/room-bookings/{roomBooking}/medications/{medication}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:146
* @route '/room-bookings/{roomBooking}/medications/{medication}'
*/
destroy.url = (args: { roomBooking: number | { id: number }, medication: number | { id: number } } | [roomBooking: number | { id: number }, medication: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            roomBooking: args[0],
            medication: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        roomBooking: typeof args.roomBooking === 'object'
        ? args.roomBooking.id
        : args.roomBooking,
        medication: typeof args.medication === 'object'
        ? args.medication.id
        : args.medication,
    }

    return destroy.definition.url
            .replace('{roomBooking}', parsedArgs.roomBooking.toString())
            .replace('{medication}', parsedArgs.medication.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:146
* @route '/room-bookings/{roomBooking}/medications/{medication}'
*/
destroy.delete = (args: { roomBooking: number | { id: number }, medication: number | { id: number } } | [roomBooking: number | { id: number }, medication: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:146
* @route '/room-bookings/{roomBooking}/medications/{medication}'
*/
const destroyForm = (args: { roomBooking: number | { id: number }, medication: number | { id: number } } | [roomBooking: number | { id: number }, medication: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:146
* @route '/room-bookings/{roomBooking}/medications/{medication}'
*/
destroyForm.delete = (args: { roomBooking: number | { id: number }, medication: number | { id: number } } | [roomBooking: number | { id: number }, medication: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const medications = {
    store: Object.assign(store, store),
    destroy: Object.assign(destroy, destroy),
}

export default medications