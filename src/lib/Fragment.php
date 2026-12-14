<?php

namespace YNotRadio\Lib;

/**
 * PROTOTYPE: stitch HTML fragments rendered on Netlify into PHP pages.
 *
 * A migrated page keeps the PHP header and footer and asks a fragment
 * renderer (prototypes/fragments/astro or prototypes/fragments/htmx) for its
 * body. Off unless FRAGMENT_BASE_URL is set, so production is unaffected.
 *
 *   FRAGMENT_BASE_URL     e.g. http://localhost:4321 (Astro) or :8081 (11ty)
 *   FRAGMENT_PATH_SUFFIX  "" for Astro, ".html" for the static 11ty build
 *   FRAGMENT_MODE         "server" (default): PHP fetches and inlines the HTML
 *                         "client": htmx in the browser fetches it through
 *                         the same-origin /fragment.php proxy
 *
 * If the renderer is slow, down, or returns anything but 200, the page falls
 * back to its legacy PHP rendering.
 */
class Fragment
{
    /** Fragments that may be requested, including via /fragment.php. */
    public const ALLOWED = ['concerts'];

    private const CONNECT_TIMEOUT_MS = 300;
    private const TOTAL_TIMEOUT_MS = 1500;

    /** @var callable|null fn(string $url): array{0: int, 1: string} */
    private static $fetcher = null;

    public static function isEnabled(array $env): bool
    {
        return ($env['FRAGMENT_BASE_URL'] ?? '') !== '';
    }

    public static function url(string $name, array $env, array $query = []): string
    {
        $base = rtrim($env['FRAGMENT_BASE_URL'] ?? '', '/');
        $suffix = $env['FRAGMENT_PATH_SUFFIX'] ?? '';
        $qs = $query ? '?' . http_build_query($query) : '';
        return "{$base}/fragments/{$name}{$suffix}{$qs}";
    }

    /** The fragment's HTML, or null if it is unknown, disabled or failed. */
    public static function fetch(string $name, array $env, array $query = []): ?string
    {
        if (!in_array($name, self::ALLOWED, true) || !self::isEnabled($env)) {
            return null;
        }
        $fetcher = self::$fetcher ?? [self::class, 'curlGet'];
        [$status, $body] = $fetcher(self::url($name, $env, $query));
        return $status === 200 ? $body : null;
    }

    /**
     * Echo the fragment, or run $legacy to render the page the old way.
     * In client mode, echo an htmx placeholder instead.
     */
    public static function render(string $name, array $env, callable $legacy, array $query = []): void
    {
        if (!self::isEnabled($env) || !in_array($name, self::ALLOWED, true)) {
            $legacy();
            return;
        }

        if (($env['FRAGMENT_MODE'] ?? 'server') === 'client') {
            echo self::clientPlaceholder($name, $env, $query);
            return;
        }

        $html = self::fetch($name, $env, $query);
        if ($html === null) {
            $legacy();
            return;
        }
        echo $html;
    }

    public static function clientPlaceholder(string $name, array $env, array $query = []): string
    {
        $proxy = '/fragment.php?' . http_build_query(['name' => $name] + $query);
        $htmx = rtrim($env['FRAGMENT_BASE_URL'], '/') . '/js/htmx.min.js';
        return '<div hx-get="' . htmlspecialchars($proxy) . '" hx-trigger="load" hx-swap="outerHTML">'
            . '<p class="fragment-loading">Loading…</p></div>'
            . '<script src="' . htmlspecialchars($htmx) . '"></script>';
    }

    /** Test seam: replace the HTTP client. Pass null to restore curl. */
    public static function setFetcher(?callable $fetcher): void
    {
        self::$fetcher = $fetcher;
    }

    /** @return array{0: int, 1: string} */
    private static function curlGet(string $url): array
    {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT_MS => self::CONNECT_TIMEOUT_MS,
            CURLOPT_TIMEOUT_MS => self::TOTAL_TIMEOUT_MS,
            CURLOPT_HTTPHEADER => ['Accept: text/html'],
        ]);
        $body = curl_exec($ch);
        $status = $body === false ? 0 : (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        curl_close($ch);
        if ($status !== 200) {
            error_log("Fragment fetch failed ({$status}): {$url}");
        }
        return [$status, $body === false ? '' : (string) $body];
    }
}
