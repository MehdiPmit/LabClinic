import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:160
* @route '/room-bookings/{roomBooking}/services'
*/
export const store = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/room-bookings/{roomBooking}/services',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:160
* @route '/room-bookings/{roomBooking}/services'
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
* @see app/Http/Controllers/Room/RoomBookingController.php:160
* @route '/room-bookings/{roomBooking}/services'
*/
store.post = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:160
* @route '/room-bookings/{roomBooking}/services'
*/
const storeForm = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:160
* @route '/room-bookings/{roomBooking}/services'
*/
storeForm.post = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:174
* @route '/room-bookings/{roomBooking}/services/{serviceItem}'
*/
export const destroy = (args: { roomBooking: number | { id: number }, serviceItem: number | { id: number } } | [roomBooking: number | { id: number }, serviceItem: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/room-bookings/{roomBooking}/services/{serviceItem}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:174
* @route '/room-bookings/{roomBooking}/services/{serviceItem}'
*/
destroy.url = (args: { roomBooking: number | { id: number }, serviceItem: number | { id: number } } | [roomBooking: number | { id: number }, serviceItem: number | { id: number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
            roomBooking: args[0],
            serviceItem: args[1],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        roomBooking: typeof args.roomBooking === 'object'
        ? args.roomBooking.id
        : args.roomBooking,
        serviceItem: typeof args.serviceItem === 'object'
        ? args.serviceItem.id
        : args.serviceItem,
    }

    return destroy.definition.url
            .replace('{roomBooking}', parsedArgs.roomBooking.toString())
            .replace('{serviceItem}', parsedArgs.serviceItem.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:174
* @route '/room-bookings/{roomBooking}/services/{serviceItem}'
*/
destroy.delete = (args: { roomBooking: number | { id: number }, serviceItem: number | { id: number } } | [roomBooking: number | { id: number }, serviceItem: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:174
* @route '/room-bookings/{roomBooking}/services/{serviceItem}'
*/
const destroyForm = (args: { roomBooking: number | { id: number }, serviceItem: number | { id: number } } | [roomBooking: number | { id: number }, serviceItem: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see app/Http/Controllers/Room/RoomBookingController.php:174
* @route '/room-bookings/{roomBooking}/services/{serviceItem}'
*/
destroyForm.delete = (args: { roomBooking: number | { id: number }, serviceItem: number | { id: number } } | [roomBooking: number | { id: number }, serviceItem: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const services = {
    store: Object.assign(store, store),
    destroy: Object.assign(destroy, destroy),
}

export default services