import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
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
* @see \App\Http\Controllers\Room\RoomBookingController::storeMedication
* @see app/Http/Controllers/Room/RoomBookingController.php:132
* @route '/room-bookings/{roomBooking}/medications'
*/
export const storeMedication = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeMedication.url(args, options),
    method: 'post',
})

storeMedication.definition = {
    methods: ["post"],
    url: '/room-bookings/{roomBooking}/medications',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::storeMedication
* @see app/Http/Controllers/Room/RoomBookingController.php:132
* @route '/room-bookings/{roomBooking}/medications'
*/
storeMedication.url = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return storeMedication.definition.url
            .replace('{roomBooking}', parsedArgs.roomBooking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::storeMedication
* @see app/Http/Controllers/Room/RoomBookingController.php:132
* @route '/room-bookings/{roomBooking}/medications'
*/
storeMedication.post = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeMedication.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::storeMedication
* @see app/Http/Controllers/Room/RoomBookingController.php:132
* @route '/room-bookings/{roomBooking}/medications'
*/
const storeMedicationForm = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeMedication.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::storeMedication
* @see app/Http/Controllers/Room/RoomBookingController.php:132
* @route '/room-bookings/{roomBooking}/medications'
*/
storeMedicationForm.post = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeMedication.url(args, options),
    method: 'post',
})

storeMedication.form = storeMedicationForm

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroyMedication
* @see app/Http/Controllers/Room/RoomBookingController.php:146
* @route '/room-bookings/{roomBooking}/medications/{medication}'
*/
export const destroyMedication = (args: { roomBooking: number | { id: number }, medication: number | { id: number } } | [roomBooking: number | { id: number }, medication: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyMedication.url(args, options),
    method: 'delete',
})

destroyMedication.definition = {
    methods: ["delete"],
    url: '/room-bookings/{roomBooking}/medications/{medication}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroyMedication
* @see app/Http/Controllers/Room/RoomBookingController.php:146
* @route '/room-bookings/{roomBooking}/medications/{medication}'
*/
destroyMedication.url = (args: { roomBooking: number | { id: number }, medication: number | { id: number } } | [roomBooking: number | { id: number }, medication: number | { id: number } ], options?: RouteQueryOptions) => {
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

    return destroyMedication.definition.url
            .replace('{roomBooking}', parsedArgs.roomBooking.toString())
            .replace('{medication}', parsedArgs.medication.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroyMedication
* @see app/Http/Controllers/Room/RoomBookingController.php:146
* @route '/room-bookings/{roomBooking}/medications/{medication}'
*/
destroyMedication.delete = (args: { roomBooking: number | { id: number }, medication: number | { id: number } } | [roomBooking: number | { id: number }, medication: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyMedication.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroyMedication
* @see app/Http/Controllers/Room/RoomBookingController.php:146
* @route '/room-bookings/{roomBooking}/medications/{medication}'
*/
const destroyMedicationForm = (args: { roomBooking: number | { id: number }, medication: number | { id: number } } | [roomBooking: number | { id: number }, medication: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroyMedication.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroyMedication
* @see app/Http/Controllers/Room/RoomBookingController.php:146
* @route '/room-bookings/{roomBooking}/medications/{medication}'
*/
destroyMedicationForm.delete = (args: { roomBooking: number | { id: number }, medication: number | { id: number } } | [roomBooking: number | { id: number }, medication: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroyMedication.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroyMedication.form = destroyMedicationForm

/**
* @see \App\Http\Controllers\Room\RoomBookingController::storeService
* @see app/Http/Controllers/Room/RoomBookingController.php:160
* @route '/room-bookings/{roomBooking}/services'
*/
export const storeService = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeService.url(args, options),
    method: 'post',
})

storeService.definition = {
    methods: ["post"],
    url: '/room-bookings/{roomBooking}/services',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::storeService
* @see app/Http/Controllers/Room/RoomBookingController.php:160
* @route '/room-bookings/{roomBooking}/services'
*/
storeService.url = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return storeService.definition.url
            .replace('{roomBooking}', parsedArgs.roomBooking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::storeService
* @see app/Http/Controllers/Room/RoomBookingController.php:160
* @route '/room-bookings/{roomBooking}/services'
*/
storeService.post = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeService.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::storeService
* @see app/Http/Controllers/Room/RoomBookingController.php:160
* @route '/room-bookings/{roomBooking}/services'
*/
const storeServiceForm = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeService.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::storeService
* @see app/Http/Controllers/Room/RoomBookingController.php:160
* @route '/room-bookings/{roomBooking}/services'
*/
storeServiceForm.post = (args: { roomBooking: number | { id: number } } | [roomBooking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeService.url(args, options),
    method: 'post',
})

storeService.form = storeServiceForm

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroyService
* @see app/Http/Controllers/Room/RoomBookingController.php:174
* @route '/room-bookings/{roomBooking}/services/{serviceItem}'
*/
export const destroyService = (args: { roomBooking: number | { id: number }, serviceItem: number | { id: number } } | [roomBooking: number | { id: number }, serviceItem: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyService.url(args, options),
    method: 'delete',
})

destroyService.definition = {
    methods: ["delete"],
    url: '/room-bookings/{roomBooking}/services/{serviceItem}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroyService
* @see app/Http/Controllers/Room/RoomBookingController.php:174
* @route '/room-bookings/{roomBooking}/services/{serviceItem}'
*/
destroyService.url = (args: { roomBooking: number | { id: number }, serviceItem: number | { id: number } } | [roomBooking: number | { id: number }, serviceItem: number | { id: number } ], options?: RouteQueryOptions) => {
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

    return destroyService.definition.url
            .replace('{roomBooking}', parsedArgs.roomBooking.toString())
            .replace('{serviceItem}', parsedArgs.serviceItem.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroyService
* @see app/Http/Controllers/Room/RoomBookingController.php:174
* @route '/room-bookings/{roomBooking}/services/{serviceItem}'
*/
destroyService.delete = (args: { roomBooking: number | { id: number }, serviceItem: number | { id: number } } | [roomBooking: number | { id: number }, serviceItem: number | { id: number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroyService.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroyService
* @see app/Http/Controllers/Room/RoomBookingController.php:174
* @route '/room-bookings/{roomBooking}/services/{serviceItem}'
*/
const destroyServiceForm = (args: { roomBooking: number | { id: number }, serviceItem: number | { id: number } } | [roomBooking: number | { id: number }, serviceItem: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroyService.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Room\RoomBookingController::destroyService
* @see app/Http/Controllers/Room/RoomBookingController.php:174
* @route '/room-bookings/{roomBooking}/services/{serviceItem}'
*/
destroyServiceForm.delete = (args: { roomBooking: number | { id: number }, serviceItem: number | { id: number } } | [roomBooking: number | { id: number }, serviceItem: number | { id: number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroyService.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroyService.form = destroyServiceForm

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

const RoomBookingController = { index, store, show, update, storeMedication, destroyMedication, storeService, destroyService, discharge, destroy }

export default RoomBookingController