import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import medications from './medications'
import services from './services'
/**
* @see \App\Http\Controllers\Room\RoomBookingController::index
* @see app/Http/Controllers/Room/RoomBookingController.php:53
* @route '/room-bookings'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/room-bookings',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::index
* @see app/Http/Controllers/Room/RoomBookingController.php:53
* @route '/room-bookings'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::index
* @see app/Http/Controllers/Room/RoomBookingController.php:53
* @route '/room-bookings'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::index
* @see app/Http/Controllers/Room/RoomBookingController.php:53
* @route '/room-bookings'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::index
* @see app/Http/Controllers/Room/RoomBookingController.php:53
* @route '/room-bookings'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::index
* @see app/Http/Controllers/Room/RoomBookingController.php:53
* @route '/room-bookings'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::index
* @see app/Http/Controllers/Room/RoomBookingController.php:53
* @route '/room-bookings'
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
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:90
* @route '/room-bookings'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/room-bookings',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:90
* @route '/room-bookings'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:90
* @route '/room-bookings'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:90
* @route '/room-bookings'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::store
* @see app/Http/Controllers/Room/RoomBookingController.php:90
* @route '/room-bookings'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Room\RoomBookingController::show
* @see app/Http/Controllers/Room/RoomBookingController.php:83
* @route '/room-bookings/{roomBooking}'
*/
export const show = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/room-bookings/{roomBooking}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::show
* @see app/Http/Controllers/Room/RoomBookingController.php:83
* @route '/room-bookings/{roomBooking}'
*/
show.url = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{roomBooking}', parsedArgs.roomBooking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::show
* @see app/Http/Controllers/Room/RoomBookingController.php:83
* @route '/room-bookings/{roomBooking}'
*/
show.get = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::show
* @see app/Http/Controllers/Room/RoomBookingController.php:83
* @route '/room-bookings/{roomBooking}'
*/
show.head = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::show
* @see app/Http/Controllers/Room/RoomBookingController.php:83
* @route '/room-bookings/{roomBooking}'
*/
const showForm = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::show
* @see app/Http/Controllers/Room/RoomBookingController.php:83
* @route '/room-bookings/{roomBooking}'
*/
showForm.get = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::show
* @see app/Http/Controllers/Room/RoomBookingController.php:83
* @route '/room-bookings/{roomBooking}'
*/
showForm.head = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\Room\RoomBookingController::update
* @see app/Http/Controllers/Room/RoomBookingController.php:104
* @route '/room-bookings/{roomBooking}'
*/
export const update = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/room-bookings/{roomBooking}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::update
* @see app/Http/Controllers/Room/RoomBookingController.php:104
* @route '/room-bookings/{roomBooking}'
*/
update.url = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{roomBooking}', parsedArgs.roomBooking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::update
* @see app/Http/Controllers/Room/RoomBookingController.php:104
* @route '/room-bookings/{roomBooking}'
*/
update.patch = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::update
* @see app/Http/Controllers/Room/RoomBookingController.php:104
* @route '/room-bookings/{roomBooking}'
*/
const updateForm = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PATCH',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::update
* @see app/Http/Controllers/Room/RoomBookingController.php:104
* @route '/room-bookings/{roomBooking}'
*/
updateForm.patch = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Room\RoomBookingController::discharge
* @see app/Http/Controllers/Room/RoomBookingController.php:188
* @route '/room-bookings/{roomBooking}/discharge'
*/
export const discharge = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: discharge.url(args, options),
    method: 'post',
})

discharge.definition = {
    methods: ["post"],
    url: '/room-bookings/{roomBooking}/discharge',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::discharge
* @see app/Http/Controllers/Room/RoomBookingController.php:188
* @route '/room-bookings/{roomBooking}/discharge'
*/
discharge.url = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return discharge.definition.url
            .replace('{roomBooking}', parsedArgs.roomBooking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::discharge
* @see app/Http/Controllers/Room/RoomBookingController.php:188
* @route '/room-bookings/{roomBooking}/discharge'
*/
discharge.post = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: discharge.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::discharge
* @see app/Http/Controllers/Room/RoomBookingController.php:188
* @route '/room-bookings/{roomBooking}/discharge'
*/
const dischargeForm = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: discharge.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::discharge
* @see app/Http/Controllers/Room/RoomBookingController.php:188
* @route '/room-bookings/{roomBooking}/discharge'
*/
dischargeForm.post = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: discharge.url(args, options),
    method: 'post',
})

discharge.form = dischargeForm

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:118
* @route '/room-bookings/{roomBooking}'
*/
export const destroy = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/room-bookings/{roomBooking}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:118
* @route '/room-bookings/{roomBooking}'
*/
destroy.url = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{roomBooking}', parsedArgs.roomBooking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:118
* @route '/room-bookings/{roomBooking}'
*/
destroy.delete = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroy
* @see app/Http/Controllers/Room/RoomBookingController.php:118
* @route '/room-bookings/{roomBooking}'
*/
const destroyForm = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see app/Http/Controllers/Room/RoomBookingController.php:118
* @route '/room-bookings/{roomBooking}'
*/
destroyForm.delete = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const roomBookings = {
    index: Object.assign(index, index),
    store: Object.assign(store, store),
    show: Object.assign(show, show),
    update: Object.assign(update, update),
    medications: Object.assign(medications, medications),
    services: Object.assign(services, services),
    discharge: Object.assign(discharge, discharge),
    destroy: Object.assign(destroy, destroy),
}

export default roomBookings