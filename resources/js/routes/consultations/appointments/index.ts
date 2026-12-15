import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Clinical\ConsultationController::transition
* @see app/Http/Controllers/Clinical/ConsultationController.php:143
* @route '/consultations/appointments/{appointment}/transition'
*/
export const transition = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transition.url(args, options),
    method: 'post',
})

transition.definition = {
    methods: ["post"],
    url: '/consultations/appointments/{appointment}/transition',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::transition
* @see app/Http/Controllers/Clinical/ConsultationController.php:143
* @route '/consultations/appointments/{appointment}/transition'
*/
transition.url = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { appointment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { appointment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            appointment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        appointment: typeof args.appointment === 'object'
        ? args.appointment.id
        : args.appointment,
    }

    return transition.definition.url
            .replace('{appointment}', parsedArgs.appointment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::transition
* @see app/Http/Controllers/Clinical/ConsultationController.php:143
* @route '/consultations/appointments/{appointment}/transition'
*/
transition.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transition.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::transition
* @see app/Http/Controllers/Clinical/ConsultationController.php:143
* @route '/consultations/appointments/{appointment}/transition'
*/
const transitionForm = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: transition.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Clinical\ConsultationController::transition
* @see app/Http/Controllers/Clinical/ConsultationController.php:143
* @route '/consultations/appointments/{appointment}/transition'
*/
transitionForm.post = (args: { appointment: number | { id: number } } | [appointment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: transition.url(args, options),
    method: 'post',
})

transition.form = transitionForm

const appointments = {
    transition: Object.assign(transition, transition),
}

export default appointments