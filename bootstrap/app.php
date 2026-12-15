<?php

use App\ActivityLog\AuditContext;
use App\Enums\AppLocale;
use App\Http\Middleware\AuditRequestContext;
use App\Http\Middleware\EnsureUserIsActive;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RedirectIfSetupRequired;
use App\Http\Middleware\SetLocale;
use App\Services\Setting\LocaleService;
use Illuminate\Contracts\Auth\Middleware\AuthenticatesRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withSingletons([
        AuditContext::class,
    ])
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            SetLocale::class,
            AuditRequestContext::class,
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            RedirectIfSetupRequired::class,
            EnsureUserIsActive::class,
        ]);

        // The setup gate must run before authentication so an uninstalled
        // app sends guests to the wizard instead of the login screen.
        $middleware->prependToPriorityList(
            before: AuthenticatesRequests::class,
            prepend: RedirectIfSetupRequired::class,
        );

        // Keep the developer tools reachable while the app is in maintenance
        // mode so a super admin can toggle it back off.
        $middleware->preventRequestsDuringMaintenance([
            'admin/settings/developer',
            'admin/settings/developer/*',
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Render a branded Inertia error page for browser requests instead of
        // the default Symfony error screen.
        $exceptions->respond(function (Response $response, Throwable $exception, Request $request) {
            $status = $response->getStatusCode();

            $renderable = [403, 404, 419, 429, 500, 503];

            if ($request->expectsJson() || ! in_array($status, $renderable, true)) {
                return $response;
            }

            // Drop DB-dependent shared props (notifications, clinic settings, etc.)
            // so a 500 caused by an unavailable database never crashes the error page.
            Inertia::flushShared();

            $locale = app()->getLocale();

            return Inertia::render('errors/error', [
                'status' => $status,
                'name' => config('app.name'),
                'i18n' => [
                    'locale' => $locale,
                    'fallbackLocale' => (string) config('app.fallback_locale', 'en'),
                    'translations' => app(LocaleService::class)->dictionary($locale),
                    'supported' => AppLocale::shared(),
                ],
            ])
                ->toResponse($request)
                ->setStatusCode($status);
        });
    })->create();
